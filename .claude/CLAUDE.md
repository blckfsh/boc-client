# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server with HMR at http://localhost:5173
npm run build      # Build for production (outputs build/client/ and build/server/)
npm start          # Serve the production build
npm run typecheck  # Generate React Router types + run tsc (run after code changes)
```

## Architecture

This is a **React Router v7 SSR** application (not Next.js). The framework is React Router 7 with Vite, TypeScript strict mode, and TailwindCSS v4.

### Key conventions

- `app/` is the source root; `~/` is a TypeScript path alias for it
- Routes are declared in `app/routes.ts` (manual config, not convention-based file routing)
- Each route file in `app/routes/` exports a default component and can export `loader`/`action` functions for data fetching/mutations — this is the React Router pattern, not `getServerSideProps`
- Route files import auto-generated types from `./+types/[route-name]` (e.g. `import type { Route } from "./+types/home"`); run `npm run typecheck` to regenerate
- SSR is enabled (`react-router.config.ts` → `ssr: true`); loaders run on the server
- TailwindCSS is configured via `app/app.css` with `@import "tailwindcss"` — no separate tailwind.config file needed (v4 uses CSS-first config)
- Dark mode is supported via CSS theme variables in `app/app.css`

### Adding a route

1. Register it in `app/routes.ts` using `route()` or `index()` from `@react-router/dev/routes`
2. Create `app/routes/[name].tsx` exporting a default component; optionally export `meta`, `loader`, `action`

### Build outputs

- `build/client/` — static assets served to browsers
- `build/server/` — Node.js server entry

### Root layout

`app/root.tsx` is the global layout shell. It exports:
- `links` — loads Inter font from Google Fonts
- `Layout` — wraps every page with `<html>`, `<head>`, `<Scripts>`, etc.
- `App` — renders `<Outlet />` for child routes
- `ErrorBoundary` — catches unhandled errors and 404s app-wide

### Deployment

A `Dockerfile` is included for containerized deployment using the built-in React Router server (`react-router-serve`), which listens on port 3000.

## Code style

- Use ES modules (`import`/`export`), not CommonJS (`require`)
- Destructure imports when possible (e.g. `import { foo } from 'bar'`)
- Tailwind theme tokens (fonts, colors, spacing) go inside `@theme {}` in `app/app.css` — there is no `tailwind.config.js`

## Testing & linting

No test runner or linter is configured. `npm run typecheck` (React Router typegen + `tsc`) is the only static-analysis step.
