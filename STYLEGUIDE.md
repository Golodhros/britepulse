# BritePulse style guide

## React reports

- Aim to keep React component files under 600 lines. When a file approaches that size, split it by cohesive responsibility; avoid arbitrary fragmentation that makes related behavior harder to follow.
- Keep user-facing report copy, including accessible labels, empty states and parameterized messages, in the report's `copy.ts`. Keep units, unknown values and measurement terminology accurate; do not move data values, CSS classes, selectors or protocol identifiers into copy.
- Put report-level views in `features/` and reusable UI components in `components/`. Give each view or component its own folder with its file and unit test together. Keep the report's `App.tsx` entry point outside those folders, and put report loading and parsing in `services/`.
- Extract cohesive, reusable components and controls when they simplify the view or are shared. Compose existing components before adding a new abstraction, and keep a component specific when sharing would obscure its behavior.
- Add meaningful unit tests for every extracted component, covering its observable behavior and relevant empty or unknown states. Use browser tests as well for interactive and layout behavior that unit tests cannot establish.
- Unit test report helpers in `lib/`, including edge cases that affect displayed measurements.
- Separate measurement and comparison calculations from rendering. Preserve explicit partial, incompatible and missing-data states, accessible labels and keyboard behavior.

## General conventions

Use the repository's Oxfmt and ESLint configuration for mechanical formatting. Keep public contract names, units and documentation consistent with the data they describe. Consult `AGENTS.md` for the development and validation workflows.
