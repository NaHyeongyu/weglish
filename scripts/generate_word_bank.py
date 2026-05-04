from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Iterable
from xml.etree import ElementTree as ET
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "weglish_v1_app_dataset_usage_pattern_friendly_ko.xlsx"
SOURCE_SHEET = "App Dataset"
OUTPUT = ROOT / "src/features/daily-word/data/wordBank.generated.ts"
NS = {
    "a": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "pattern"


def read_shared_strings(zip_file: ZipFile) -> list[str]:
    if "xl/sharedStrings.xml" not in zip_file.namelist():
        return []

    root = ET.fromstring(zip_file.read("xl/sharedStrings.xml"))
    strings = []
    for item in root.findall("a:si", NS):
        strings.append("".join(text.text or "" for text in item.findall(".//a:t", NS)))
    return strings


def cell_value(cell: ET.Element, shared_strings: list[str]) -> str:
    cell_type = cell.attrib.get("t")

    if cell_type == "inlineStr":
        return "".join(text.text or "" for text in cell.findall(".//a:t", NS)).strip()

    value = cell.find("a:v", NS)
    if value is None:
        return ""

    raw_value = value.text or ""
    if cell_type == "s":
        return shared_strings[int(raw_value)].strip()

    return raw_value.strip()


def column_index(cell_reference: str) -> int:
    letters = "".join(character for character in cell_reference if character.isalpha())
    index = 0

    for letter in letters:
        index = index * 26 + ord(letter.upper()) - ord("A") + 1

    return index - 1


def rows_from_sheet(path: Path, sheet_name: str) -> Iterable[list[str]]:
    with ZipFile(path) as zip_file:
        shared_strings = read_shared_strings(zip_file)
        workbook = ET.fromstring(zip_file.read("xl/workbook.xml"))
        sheets = workbook.findall("a:sheets/a:sheet", NS)
        if not sheets:
            raise ValueError("Workbook has no sheets")

        source_sheet = next(
            (sheet for sheet in sheets if sheet.attrib.get("name") == sheet_name),
            None,
        )
        if source_sheet is None:
            available_sheets = ", ".join(sheet.attrib.get("name", "") for sheet in sheets)
            raise ValueError(
                f"Missing source sheet {sheet_name!r}. Available sheets: {available_sheets}"
            )

        rel_id = source_sheet.attrib[
            "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
        ]
        rels = ET.fromstring(zip_file.read("xl/_rels/workbook.xml.rels"))
        target_by_id = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels}
        target = target_by_id[rel_id].lstrip("/")
        if not target.startswith("xl/"):
            target = f"xl/{target}"

        worksheet = ET.fromstring(zip_file.read(target))
        for row in worksheet.findall("a:sheetData/a:row", NS):
            values: list[str] = []
            for cell in row.findall("a:c", NS):
                position = column_index(cell.attrib.get("r", "A1"))
                while len(values) <= position:
                    values.append("")
                values[position] = cell_value(cell, shared_strings)

            yield values


def main() -> None:
    rows = list(rows_from_sheet(SOURCE, SOURCE_SHEET))
    if not rows:
        raise ValueError("No rows found in source workbook")

    headers = rows[0]
    index = {header: position for position, header in enumerate(headers)}
    required_headers = [
        "ID",
        "Expression",
        "Korean Meaning",
        "Category",
        "Level",
        "Main Sentence",
        "Sentence Meaning",
        "Tip (KO)",
    ]
    missing_headers = [header for header in required_headers if header not in index]
    if missing_headers:
        raise ValueError(f"Missing required headers: {', '.join(missing_headers)}")

    def get_row_value(row: list[str], header: str) -> str:
        position = index[header]
        if position >= len(row):
            return ""

        return row[position]

    def get_optional_row_value(row: list[str], header: str) -> str:
        position = index.get(header)
        if position is None or position >= len(row):
            return ""

        return row[position]

    words = []
    seen_ids = set()

    for row in rows[1:]:
        if not row or not get_row_value(row, "Expression"):
            continue

        source_id = get_row_value(row, "ID")
        phrase = get_row_value(row, "Expression")
        id_phrase = get_optional_row_value(row, "Base Expression") or phrase
        generated_id = f"wg4-{int(float(source_id)):04d}-{slugify(id_phrase)}"
        if generated_id in seen_ids:
            generated_id = f"{generated_id}-{len(seen_ids) + 1}"
        seen_ids.add(generated_id)

        words.append(
            {
                "id": generated_id,
                "sourceId": int(float(source_id)),
                "phrase": phrase,
                "meaningKo": get_row_value(row, "Korean Meaning"),
                "category": get_row_value(row, "Category"),
                "level": get_row_value(row, "Level"),
                "example": get_row_value(row, "Main Sentence"),
                "exampleKo": get_row_value(row, "Sentence Meaning"),
                "usageNuance": get_row_value(row, "Tip (KO)"),
                "note": "",
            }
        )

    payload = json.dumps(words, ensure_ascii=False, indent=2)
    OUTPUT.write_text(
        "import type { DailyWord } from '../model/DailyWord';\n\n"
        "// Generated by scripts/generate_word_bank.py. Do not edit manually.\n"
        f"export const wordBank = {payload} satisfies DailyWord[];\n",
        encoding="utf-8",
    )

    print(f"Generated {len(words)} words -> {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
