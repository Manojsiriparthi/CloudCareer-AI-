# Frontend

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type check, then production build in `dist/` |
| `npm run preview` | Serve `dist/` with the production Content-Security-Policy |
| `npm run lint` | ESLint, including accessibility and React hooks rules |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:e2e` | Browser tests against `dist/` (Playwright). Run `npm run build` first |

The browser tests need Chromium: run `npx playwright install chromium` once, or set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Chrome.

## Structure

| Path | Contents |
| --- | --- |
| `src/app/` | Routes, route guards, and the sign-in and user-data contexts |
| `src/pages/` | One file per page, each loaded on first visit |
| `src/components/` | `ui/` building blocks, `layout/` and `charts/` |
| `src/services/` | The only code that reads or writes data |
| `src/data/` | Courses, labs, questions and roadmaps, plus `samples.ts` |
| `src/lib/` | Pure functions: validation, job matching, filters, storage |
| `tests/`, `e2e/` | Vitest and Playwright tests |

## Rules worth knowing

- **Pages never import from `src/data/`.** They call `src/services/`, whose functions are already async. Phase 2 replaces their bodies with API calls, and `authService` with Cognito.
- **Anything from `samples.ts` needs a `<SampleBadge />`** in the same card.
- **Route guards are not security.** They hide pages. The Phase 2 API must authorise every request.
- **No inline scripts or styles.** The Content-Security-Policy blocks them. When Phase 2 adds API and Cognito addresses, update `connect-src` in `security-headers.ts` and in the CloudFront module. A test fails if they differ.
