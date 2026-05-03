# Data Strategy

The workbook in `data/source` is the editable source for the word bank. The app must not load the `.xlsx` at runtime.

Use `scripts/generate_word_bank.py` to export only the compact fields needed by the app into `src/features/daily-word/data/wordBank.generated.ts`.

## Runtime State

Each word has one derived local state:

- `pending`: waiting to be shown.
- `again`: shown or returned to review.
- `achieve`: learning completed.

The app stores only user progress locally:

- random seed
- today's selected word id
- ids already served as the daily word
- non-pending word statuses

Pending is the default and is not written for every word, keeping storage small.

## Scheduling

Daily selection uses the local seed plus the current date to choose one pending word. Served pending words are not selected again until the pending pool is exhausted.

Review lists show `again` words first. `achieve` words stay available so the user can move them back to review.
