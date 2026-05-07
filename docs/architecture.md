# Architecture

This is a **React Router v7 SSR** application (not Next.js). The framework is React Router 7 with Vite, TypeScript strict mode, and TailwindCSS v4.

## Key conventions

- `app/` is the source root; `~/` is a TypeScript path alias for it (defined in `tsconfig.json` `paths`, resolved in Vite via `resolve.tsconfigPaths: true`)
- Routes are declared in `app/routes.ts` (manual config, not convention-based file routing)
- Each route file in `app/routes/` exports a default component and can export `loader`, `action`, and `meta` functions — this is the React Router pattern, not `getServerSideProps`
- Route files import auto-generated types from `./+types/[route-name]` (e.g. `import type { Route } from "./+types/home"`); run `npm run typecheck` to regenerate
- SSR is enabled (`react-router.config.ts` → `ssr: true`); loaders run on the server
- TailwindCSS is configured via `app/app.css` with `@import "tailwindcss"` — no separate tailwind.config file needed (v4 uses CSS-first config)
- Dark mode is supported via CSS theme variables in `app/app.css`
- `app/welcome/` contains the default scaffold placeholder (`welcome.tsx`, `logo-dark.svg`, `logo-light.svg`) — replace when building real pages

## Adding a route

1. Register it in `app/routes.ts` using `route()` or `index()` from `@react-router/dev/routes`
2. Create `app/routes/[name].tsx` exporting a default component; optionally export `meta` (page title/meta tags), `loader` (server data), `action` (form mutations)

## Build outputs

- `build/client/` — static assets served to browsers
- `build/server/` — Node.js server entry

## Root layout

`app/root.tsx` is the global layout shell. It exports:
- `links` — loads Inter font from Google Fonts
- `Layout` — wraps every page with `<html>`, `<head>`, `<Scripts>`, `<ScrollRestoration>`, etc.
- `App` — renders `<Outlet />` for child routes
- `ErrorBoundary` — catches unhandled errors and 404s app-wide

## Data Flow

All content is static — no server loaders fetch remote data. `app/data/bookData.ts` is the single source of truth, imported directly by route components.

```
app/data/bookData.ts
  └── BookPage[] (6 pages) + prayerLines[] (10 lines)
        │
        ├── / (home.tsx)
        │     └── static; "Begin" button → navigate("/book")
        │
        ├── /book (book.tsx)
        │     ├── Imports BookPage[] directly (no loader)
        │     ├── Reads URL param ?page=N → initial currentIndex
        │     ├── Local state: currentIndex (0–5)
        │     ├── swipe / prev / next → setCurrentIndex
        │     ├── progress dot tap → setCurrentIndex (jump)
        │     └── page 5 CTA → navigate("/prayer")
        │
        └── /prayer (prayer.tsx)
              ├── Imports prayerLines[] directly (no loader)
              ├── Local state: lineIndex (0–9), done (bool)
              ├── "Next" → setLineIndex; "I prayed this prayer" → setDone(true)
              └── confirmation screen → navigate("/book?page=5")
```

## Deployment

A `Dockerfile` is included for containerized deployment using the built-in React Router server (`react-router-serve`), which listens on port 3000.
