# Design Guide

The app should feel like a quiet daily ritual, not a full study platform. The product promise is simple: one English word appears at the right moment, and the user can gently keep or revisit it.

## Reference App

Use Toss as the primary UI reference. Borrow the clear hierarchy, bright neutral surfaces, strong blue primary action, compact controls, and low-friction financial-app polish. Do not copy Toss branding, exact screens, illustrations, or proprietary assets.

Avoid using game-first language learning apps as the main reference. Points, streak pressure, dense cards, and large content libraries can make this product feel heavier than it needs to be.

## Product Scope

Build only the essential loop first:

- Show today's word on the home screen.
- Show today's word in the home-screen widget.
- Show today's word on the lock screen where the platform supports it.
- Let users review previous words.
- Let users mark a word as memorized.
- Let users send a memorized word back into review.

Everything else is out of scope until the core loop feels excellent. This includes lessons, quizzes, social features, achievements, feeds, articles, leaderboards, and large browse/search surfaces.

## UX Principles

- One primary object per screen. The word is the hero.
- Reduce decisions. The user should never need to choose a course, level, category, or mode to get value.
- Keep sessions short. A normal app visit should be useful in under 30 seconds.
- Make review feel light. Reviewing is a small maintenance action, not a test.
- Avoid guilt. Do not overemphasize missed days, streak loss, or completion pressure.
- Prefer direct state labels: `Today's word`, `Review`, `Memorized`.

## Information Architecture

Start with two main areas:

- `Today`: the current word, pronunciation, meaning, example, and memorized action.
- `Review`: previous words that are not memorized, plus a quiet way to see memorized words and move them back to review.

The app can grow into tabs later, but the first implementation should not require a heavy navigation system. A segmented control or simple two-view switch is enough.

## Today Screen

The first screen should show:

- Date or small eyebrow label.
- English word.
- Pronunciation.
- Short meaning.
- One example sentence.
- Primary action: mark as memorized.
- Secondary action: review previous words.

Do not show multiple word cards, recommendations, progress dashboards, long explanations, or promotional content on this screen.

## Review Experience

Review should be a calm list of words. Each item should show only enough to recognize it:

- Word.
- Short meaning.
- Memorized state.

Tapping a review item can open the same detail treatment as today's word. Memorized words should not disappear permanently; they should move to a lower-priority memorized section where the user can return them to review.

## Widget And Lock Screen

Widgets should be glanceable:

- Small widget: word and short meaning only.
- Medium widget: word, pronunciation, short meaning, and a small app-open affordance.
- Lock screen: word only, or word plus very short meaning if space allows.

Do not put review controls, long examples, or multiple words into widgets. The widget's job is exposure, not full study.

## Visual Direction

- Mood: clean, direct, calm, and trustworthy.
- Layout: centered reading surfaces with generous margins.
- Cards: use sparingly. Prefer whitespace and subtle dividers.
- Color: cool neutral background, deep readable text, muted support text, and one clear Toss-like blue accent.
- Typography: one strong display treatment for the word; everything else should be quiet and easy to scan.
- Components: compose screens from shared primitives in `src/shared/ui` before adding feature-local UI.
- Motion: subtle state changes only. No reward animations until the core flow is proven.

## Content Rules

- Meanings must be short enough to read at a glance.
- Examples should be natural and concise.
- Avoid showing more than one learning objective at a time.
- A word can have richer metadata internally, but the UI should reveal only what helps the current task.

## Design Tokens

- Background: `gray50`.
- Surface: `white` or `gray100`.
- Text: `gray900`, `gray800`, `gray700`, `gray500`.
- Border: `gray200`.
- Accent: `blue500`, with `blue50` for soft selected states.

These tokens should live in `src/shared/theme` and evolve from actual UI needs.
