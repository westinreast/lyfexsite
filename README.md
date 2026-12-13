# LyfeX marketing site

A self-contained **Vite + React + TS + Tailwind** marketing site, styled in the LyfeX
**Aurora** language. Fully isolated from the Flutter/Python app — it lives entirely under
`web/`, has its own `package.json` + `node_modules`, and touches no app code.

## The gimmick (no LLM, pure client-side math)

The site ports the **real** LyfeX engine formulas to TypeScript (`src/engine/`):

| Web module | Ported from |
| --- | --- |
| `engine/mifflin.ts` | `onboarding_nutrition.py` — Mifflin-St Jeor BMR + activity multipliers |
| `engine/safety.ts` | `fueling/axes/acute.py` — `safety_max_pace` / `clamp_pace_to_safety` |
| `engine/kalman.ts` | `fueling/axes/trend_filters.py` — `compute_rate_kalman` (2-state local-linear-trend) |
| `engine/forecast.ts` | weekly closed-loop using the above (adapting TDEE + biting safety cap) |
| `engine/noise.ts` | deterministic noisy weigh-in generator for the Kalman demo |

Two interactive surfaces:

1. **Playable Engine** — drag current weight / goal / pace and the Aurora chart forecasts your
   real trajectory live: the cap `max(2 lb/wk, 1% BW)` visibly engaging, TDEE adapting as weight
   falls, the curve converging to your pace.
2. **Signal through noise** — scrub noisy daily weigh-ins and watch the actual Kalman filter draw
   the true trend and call the real rate of change with honest confidence.

No LLM. The quiz math runs in your browser and your answers never leave the page. The one network call is the optional launch-list email.

## Local development

```bash
cd web
npm install
npm run dev      # http://localhost:5173
npm run build    # → web/dist (static, Cloudflare Pages target)
npm run preview  # serve the production build locally
```

## Cloudflare Pages settings

- **Production branch:** `marketing-site`
- **Root directory:** `web`
- **Build command:** `npm run build`
- **Build output directory:** `dist` (resolves to `web/dist`)
- **Framework preset:** Vite (or "None" — the build command above is all that's needed)
- Node version: 18+ (24 used in dev). Set `NODE_VERSION=20` in Pages env vars if needed.

## Site v2 (Dec 11, 2026)

- Home: quiz on top, product below. Pages: `#/` and `#/pricing` (hash routes, static host).
- `src/content.ts` holds the three switches: `LAUNCH_PHASE` ('waitlist' or 'open_beta'), `CARRY_OVER_READY` and `EMAIL_NUMBERS_READY` (both false until the backend exists).
- The numbers are computed in the browser by `src/engine` (`firstNumber.ts`), held to the Python owner by `npm test` against `tests/fixtures/vectors.json` (source commit in `tests/fixtures/README.md`).
- Email goes through `saveQuiz(email, answers, result)` in `src/quiz/save.ts`. Today it sends the email only; answers are not sent anywhere.

## Hosting and URLs (Dec 12, 2026)

- lyfex.ai is Cloudflare Pages, built with the default base `/` (verified: the live bundle equals `main` built with no flags). The GitHub Pages workflow builds with `--base=/lyfexsite/` for westinreast.github.io/lyfexsite/.
- `/support/` and `/delete-account/` are real files (also `#/support`, `#/delete-account`). `404.html` is written only under a sub-path base, so Cloudflare keeps its single-page fallback for `/saved` and `/app/claim`.
- Legal pages live in separate repos: westinreast.github.io/lyfexprivacy/ (privacy, terms.html) and westinreast.github.io/deleteyouraccount/. The Play listing points there, not here.
