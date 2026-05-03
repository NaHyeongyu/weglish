# Code Conventions

This project starts with a small feature-first structure. Keep modules boring and explicit until the app has repeated patterns worth abstracting.

## Structure

- `src/app`: app composition, providers, navigation, and app-level setup.
- `src/features/<feature>`: user-facing product areas. A feature owns its screens, local components, data access, and model types.
- `src/shared`: reusable code that has no product feature ownership, such as theme tokens, primitive UI, and generic utilities.
- `ios` and `android`: native app, widget, and platform integration code.

## Import Direction

- `app` can import from `features` and `shared`.
- `features` can import from their own folders and `shared`.
- `shared` cannot import from `app` or `features`.
- Cross-feature imports should be avoided. Move genuinely common code into `shared`.

## Feature Layout

Use these folders when a feature needs them:

- `screens`: route-level React Native screens.
- `components`: feature-specific UI components.
- `data`: local fixtures, API adapters, and persistence adapters.
- `model`: TypeScript types and feature-level pure logic.

## TypeScript

- Export named functions, components, constants, and types from feature modules.
- Keep the root `App.tsx` as a thin React Native entry shim.
- Prefer explicit props types for exported components.
- Avoid inline styles in components except for one-off values that depend on runtime state.

## Native Widgets

Native widgets currently duplicate the daily word content on each platform. When the app gains persistence, add a shared sync boundary instead of letting React Native UI, WidgetKit, and Glance each own separate content logic.
