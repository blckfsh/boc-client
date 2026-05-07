---
name: tech-debt
description: Scan the codebase for technical debt, deprecated patterns, and areas that need cleanup, then produce a prioritized report.
---

# Tech Debt Scanner

Scan the project for technical debt and create a prioritized report.

## Steps

### Generic checks
1. Search for TODO, FIXME, HACK, and XXX comments across all source files
2. Look for deprecated API usage and outdated patterns
3. Check for duplicated code blocks (3+ similar lines)
4. Identify functions longer than 50 lines
5. Flag any hardcoded values that should be config/env vars
6. Check for missing error handling (try/catch, .catch())

### React Router v7 / project-specific checks
7. Find any `"use client"` directives (this is React Router, not Next.js)
8. Find any `require()` calls — project uses ES modules only
9. Find any `process.env` references in client-side code (routes or components rendered in the browser)
10. Find route files missing the auto-generated type import (`./+types/[route-name]`)
11. Find data fetching inside `useEffect` instead of a `loader`
12. Find form mutations using inline `fetch`/`axios` instead of a route `action`
13. Find browser globals (`window`, `document`, `localStorage`) used at module scope, in loaders, or in actions

## Output Format

Print a prioritized summary grouped by severity:

- **Critical** — Things that could break in production
- **High** — Should fix soon
- **Medium** — Clean up when touching nearby code
- **Low** — Nice to have improvements

For each item include: file path, line number (if applicable), a one-line description of the issue, and the recommended fix.
