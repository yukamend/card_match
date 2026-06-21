# Card Match — Architecture Review & Refactor

_Senior-engineer review of an inherited codebase, with the highest-priority fixes shipped in the same pass. Written 2026-06-21._

---

## 1. Architecture overview

Card Match is a **Next.js 16 (App Router) + Payload CMS 3** application that recommends crypto debit/credit cards. It runs on React 19 and a PostgreSQL database accessed exclusively through Payload (GraphQL is disabled; only the Local and REST APIs are used).

### Layers

| Layer | Location | Responsibility |
|---|---|---|
| **CMS / persistence** | `payload/`, `payload.config.ts`, `migrations/` | Editorial source of truth. `Cards` collection holds raw, partially-verified card data with a draft → published lifecycle and a publication gate (`payload/cardPublishing.ts`). |
| **Repository** | `lib/cardRepository*.ts` | A clean port/adapter boundary. `CardRepository` (contract) has two implementations — `payload` (default) and `local` (JSON fixtures) — selected by env var, with optional fallback. |
| **Domain mapper** | `lib/cardMapper.payload.ts` | Translates loose Payload documents into the strict `CryptoCard` domain model, defaulting every unknown field rather than throwing. |
| **Domain types** | `lib/types.ts` | The `CryptoCard` / `CardTier` / `CashbackProgram` / `UserProfile` model shared across the app. |
| **Scoring engine** | `lib/scoring.ts`, `lib/cashback.ts`, `lib/tierRequirements.ts` | Pure functions: build a profile from quiz answers, exclude ineligible cards, score each card×tier across seven weighted dimensions, and pick category winners. |
| **Presentation** | `app/(frontend)/`, `components/` | Quiz (client), results (client), card catalog (server-rendered), and card detail (server-rendered). |

### Request / data flow

```
                 ┌─────────────┐   answers (sessionStorage)   ┌──────────────┐
   /quiz ───────▶│  Quiz (CSR) │ ───────────────────────────▶│ Results (CSR)│
                 └─────────────┘                              └──────┬───────┘
                                                                     │ POST answers
                                                                     ▼
                                                   ┌──────────────────────────────┐
   /cards (SSR) ──▶ getPublishedCards() ─┐         │ POST /api/recommendations    │
   /cards/[slug] ─▶ getCardBySlug() ─────┼────────▶│  buildProfile → score → rank │
                                         │         └───────────────┬──────────────┘
                                         ▼                         ▼
                                  CardRepository ──▶ Payload Local API ──▶ Postgres
```

The quiz collects answers and persists them in `sessionStorage` (no account, no server round-trip). The results page sends those answers to the server, which builds the profile, loads published cards, runs the scoring engine, and returns the ranked result. The catalog and detail pages are server components that read directly through the repository.

---

## 2. Problem areas

The codebase is well-typed and the data-access boundary is genuinely good. The issues below are about **where work runs, duplication, and one oversized module** — not correctness of the model.

### 2.1 Structural — scoring ran in the browser _(highest impact; fixed)_

The results page fetched the **entire published catalog** from `/api/cards` and ran the full 665-line scoring engine (`getRecommendations`) **client-side** inside a `useMemo`. Consequences:

- **Payload shape leaks to the client.** Every field of every card — including `editorial` notes, raw source URLs, and verification flags — was shipped to the browser whether or not the UI rendered it.
- **Bundle + CPU cost on the device.** The whole scoring engine and cashback estimator were bundled into the client and the O(cards × tiers × programs) computation ran on the user's phone.
- **Inconsistent with the rest of the app.** `/cards` and `/cards/[slug]` already do data access on the server; only the results flow diverged.

### 2.2 Maintainability — duplicated lookup tables _(fixed)_

The same constants were copy-pasted across UI and engine, free to drift apart:

- **Country → region** map existed in both `lib/scoring.ts` and `app/(frontend)/quiz/page.tsx` (with different key casing).
- **Tier-preference → `[preferredTier, tierTolerance]`** map was duplicated verbatim in `scoring.ts` and the quiz page.
- **Custody enum ↔ 0–4 level** derivation was hand-inlined as a ternary in **three** places (`scoring.ts`, `results/page.tsx`, `userProfile.ts`).
- **Location eligibility** (`hasLocationData` / `blocked` / `supported`) was computed by two near-identical blocks inside `scoring.ts` itself.

### 2.3 Dead code _(removed)_

- `lib/recommend.ts` (`getMatches`) and the `MatchResult` type it used were exported but imported by nothing — a stale compatibility adapter.
- `/api/cards` existed only to feed the client-side scoring described in 2.1.

### 2.4 Remaining risks (documented, not yet changed)

- **`lib/scoring.ts` is a god-module (~650 lines)** mixing profile-building, alias maps, exclusions, per-dimension scoring, and result assembly. This pass extracted the shared maps and the location helper; a fuller split is recommended (see §4).
- **The scoring weights are magic numbers** scattered through `scoreCardTier`/`scoreTierForUser` with no central table and no unit tests pinning the algorithm. Refactoring scoring is currently unguarded.
- **`force-dynamic` everywhere.** The catalog and detail pages opt out of caching entirely. Card data changes rarely, so they're good candidates for ISR / `revalidate` to cut database load.
- **No request validation schema.** Inbound quiz answers are normalized defensively but not validated against a schema; a small Zod (or hand-rolled) schema at the API boundary would make bad input explicit.

---

## 3. What was changed in this pass

All changes are behavior-preserving except the intended move of scoring from client to server. Full project type-check (`tsc --noEmit`, which compiles every source file **and** the test suite) passes clean.

| Change | Files |
|---|---|
| **Scoring moved to the server.** New `POST /api/recommendations` builds the profile, loads cards, scores, and returns `{ profile, result }`. The catalog no longer crosses the wire. | `app/(frontend)/api/recommendations/route.ts` (new) |
| **Results page rewired** to POST answers and render the server result; replaced three boolean loading flags with one `LoadStatus` state machine. | `app/(frontend)/results/page.tsx` |
| **Single source of truth for profile mappings** — country→region, tier-preference map, custody enum↔level helpers. | `lib/profileMappings.ts` (new), consumed by `scoring.ts`, `quiz/page.tsx`, `userProfile.ts`, `results/page.tsx` |
| **Location eligibility de-duplicated** into one `evaluateLocation()` helper used by both the exclusion and scoring paths. | `lib/scoring.ts` |
| **Dead code deleted** — `lib/recommend.ts`, `MatchResult` type, `/api/cards` route. | removed |

### Before / after — the core data-flow fix

```diff
- // results/page.tsx (client)
- fetch("/api/cards")            // ← entire catalog to the browser
-   .then(r => r.json())
-   .then(setCards);
- const results = useMemo(
-   () => getRecommendations(profile, cards),  // ← engine runs on device
-   [cards, profile]);

+ // results/page.tsx (client)
+ fetch("/api/recommendations", { method: "POST", body: JSON.stringify(answers) })
+   .then(r => r.json())
+   .then(({ profile, result }) => { setProfile(profile); setResults(result); });
```

```ts
// app/(frontend)/api/recommendations/route.ts (server)
export async function POST(request: Request) {
  const answers = await request.json().catch(() => ({}));
  const profile = buildUserProfileFromAnswers(answers);
  const cards = await getCardsForRecommendation();
  const result = getRecommendations(profile, cards);
  return NextResponse.json({ profile, result }, { headers: { "Cache-Control": "no-store" } });
}
```

---

## 4. Refactor strategy (recommended next steps, in priority order)

1. **Pin the scoring algorithm with tests _before_ refactoring it.** Add table-driven unit tests for `buildUserProfileFromAnswers`, `getExclusionReasons`, and `scoreCardTier` against a few fixture cards. This is the prerequisite that makes everything below safe — the algorithm currently has no characterization tests.

2. **Split `lib/scoring.ts` into a `lib/scoring/` module** once tests exist:
   - `mappings.ts` — the answer alias tables (`PRIORITY_VALUES`, `REWARD_VALUES`, …).
   - `profile.ts` — `buildUserProfileFromAnswers`.
   - `exclusions.ts` — `baseExclusions` / `tierExclusions` / `evaluateLocation`.
   - `tierScore.ts` — `scoreCardTier` / `scoreTierForUser`.
   - `index.ts` — `getRecommendations` + the public barrel (keep export names stable so consumers don't change).

3. **Extract scoring weights into a single config object** (`SCORING_WEIGHTS`) so the algorithm is tunable and auditable in one place instead of as inline magic numbers.

4. **Cache the catalog.** Replace `force-dynamic` on `/cards` and `/cards/[slug]` with `revalidate`-based ISR, and revalidate on Payload publish hooks. Card data is slow-moving.

5. **Validate the API boundary.** Add a schema for the recommendations request body so malformed answers fail loudly rather than silently degrading to defaults.

---

## 5. Verification

- `npx tsc --noEmit` → **clean** (includes all app, component, lib, and test sources).
- `npm test` (`tsx --test`) and `npm run build` could **not** be executed in this review sandbox: the mounted `node_modules` contains macOS-native binaries (`@esbuild/darwin-arm64`) and the sandbox is Linux. **Run `npm test`, `npm run lint`, and `npm run build` on the development machine to confirm** — note that the three existing test files (`cashback`, `cardPublishing`, `cardMapper`) cover modules that were intentionally not modified in this pass.
