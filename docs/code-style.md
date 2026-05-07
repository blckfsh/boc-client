# Code Style

## JavaScript/TypeScript

- Use ES modules (`import`/`export`), not CommonJS (`require`)
- Destructure imports when possible (e.g. `import { foo } from 'bar'`)
- Default to writing no comments. Only add one when the WHY is non-obvious: a hidden constraint, a subtle invariant, a workaround for a specific bug
- Don't explain WHAT the code does — well-named identifiers already do that

## CSS & Styling

- Tailwind theme tokens (fonts, colors, spacing) go inside `@theme {}` in `app/app.css` — there is no `tailwind.config.js`
- TailwindCSS v4 uses CSS-first config; import via `@import "tailwindcss"` in `app/app.css`
- Dark mode is supported via CSS theme variables in `app/app.css`

## React & Components

- Each route file in `app/routes/` exports a default component and can export `loader`, `action`, and `meta` functions — this is the React Router pattern, not `getServerSideProps`
- Route files import auto-generated types from `./+types/[route-name]` (e.g. `import type { Route } from "./+types/home"`); run `npm run typecheck` to regenerate
- Prefer editing existing files to creating new ones
- Don't add features, refactor, or introduce abstractions beyond what the task requires
- No test runner or linter is configured. `npm run typecheck` (React Router typegen + `tsc`) is the only static-analysis step
