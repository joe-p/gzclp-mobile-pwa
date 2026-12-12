# GZCLP Tracker

A mobile-first, offline PWA for [GZCLP](https://www.reddit.com/r/gzcl/wiki/gzclp) — Cody Lefever's
linear progression program. Built to be used one-handed between sets.

## What it does

- **Fixed 4-day GZCLP rotation** (A1 / B1 / A2 / B2) with T1, T2, and T3 work.
- **Overview** of the next four workouts, each laid out like the "up next" card with schemes,
  working weights, and per-side plates at a glance.
- **Customizable T3 accessories.** Build one T3 list with a working weight in Settings, then pick
  which days run each accessory from a dropdown. The same exercise shares one weight everywhere.
- **Tracks current weight per lift and tier.** T1 bench and T2 bench are separate progressions, just
  like the spreadsheet.
- **Per-set rep logging.** Every set records how many reps it actually got, including the AMRAP.
  A stage is judged on total reps across all sets, not on whether each set was clean, so a set that
  came up short is made up on the AMRAP — the AMRAP row shows the catch-up count it needs.
- **AMRAP on the last set** of every lift, with an Epley e1RM estimate for T1/T2. Settings shows
  each T1/T2 lift's current e1RM from its working weight and stage rep target.
- **Optional strength levels.** Add sex, bodyweight, and age and each main lift is rated from
  Beginner to Elite using [Symmetric Strength](https://symmetricstrength.com/standards)'s
  bodyweight-ratio tables, with the gap to the next level. Levels appear on each T1/T2 lift in the
  workout previews (Overview and the up-next card), in Settings, and as a badge in the post-workout
  summary. They are reference points for strength athletes, not population percentiles; lat pulldown
  and T3 accessories are not rated.
- **Automatic progression**:
  - Hit the stage's total reps (a short set is covered by extra AMRAP reps) → add 5 lb (upper body)
    or 10 lb (lower body).
  - Fall short of the stage total → move to the next rep scheme at the same weight.
  - Fail the final scheme → reset to the first scheme at ~90% of the working weight.
  - T3 accessories add 5 lb once they clear 15 + 15 + 25 (every set at 15 reps and the AMRAP at
    25); missing any set holds the weight. T3 has no make-up — a short set cannot be covered by
    extra AMRAP reps.
- **Plate loading.** Enter the bar weight and how many pairs of each plate you own during onboarding
  or in Settings. Every exercise shows the plates to put on each side for its working weight, and
  warns when your rack can't make the exact jump.
- **Warmup ramps for T1 and T2.** Every lift shows the first warmup plus three ramp sets in its
  summary, and the pinned "On the bar" panel follows the next warmup or set with per-side plate
  math. Squat starts at 45 lb and deadlift at 135 lb; bench and OHP can drop below 45 lb with
  dumbbells. The ramp is picked automatically: 45% / 65% / 85% of the working weight when that fills
  the ramp, otherwise even jumps from the first warmup. Open a lift's "Edit log" to check off each
  warmup set; check-offs survive a reload and appear in History. The ramp is also previewed under
  each T1/T2 lift on the "up next" card and the Overview. Warmups never affect progression, and T3
  accessories have none.
- **Rest range timer** starts when you log a set. Each tier has a configurable min/max (defaults: T1 3–5 min, T2 2–3 min, T3 60–90 s). You can't skip before the minimum; while it runs, the timer sits in the pinned "Up next" card in place of the log controls and counts down to the maximum, which triggers a warning, and optional vibration is available.
- **History** of every session: sets, AMRAP reps, e1RM, and the weight earned for next time.
- **Resumable sessions** — reloading the app mid-workout picks up where you left off.
- **Interrupted workout?** Finish early; unfinished lifts keep their current weight.
- **Skip ahead.** Tap "Change day" on the start screen to do any day out of order; weights only
  change when you finish a workout, and the rotation continues from the day you picked.
- **Everything is local.** No account and no backend. Export/import a JSON backup in Settings
  from a file, or fetch one from a URL while online (the host must allow CORS).

## The program

| Day | T1 (5×3 → 6×2 → 10×1) | T2 (3×10 → 3×8 → 3×6) | T3 (15 + 15 + 25 → +5 lb) |
| --- | ---------------------- | ---------------------- | ---------- |
| A1  | Squat                  | Bench Press            | Lat Pulldown |
| B1  | Overhead Press         | Deadlift               | Barbell Row |
| A2  | Bench Press            | Squat                  | Lat Pulldown |
| B2  | Deadlift               | Overhead Press         | Barbell Row |

The last set of every lift is AMRAP, and it has to make up any reps missed earlier in the stage —
so 2/3/3/3 on a 5×3 squat means the AMRAP needs 4 reps to reach the 15-rep stage total. Leave 1–2
reps in the tank rather than grinding to failure.
T1/T2 slots are fixed; each day's T3 picks and their order are edited under Settings.

## Stack

React 19 + TypeScript + Vite, `vite-plugin-pwa` (Workbox precache, installable standalone), plain
CSS with a dark theme and safe-area support. State lives in React, persists to `localStorage`, and is
versioned/migrated on load. Progression logic is pure functions in `src/domain` and covered by Vitest.

## Development

```bash
npm install
npm run dev        # local dev server
npm run test       # unit tests (progression, sessions, storage, reducer)
npm run lint       # oxlint
npm run build      # typecheck + production build (also emits the service worker)
npm run preview    # serve the built PWA locally
npm run icons      # regenerate PWA/apple-touch icons from scripts/generate-icons.mjs
```

To try the installed PWA: run `npm run build && npm run preview`, open the URL on your phone (same
network) or on localhost, and use "Add to Home Screen". Service workers require HTTPS or localhost.

## Project layout

```
src/
  domain/       program definition, progression rules, session helpers, e1RM, formatting
  store/        reducer, persistence + backup migration, React provider/context
  components/   screens and UI pieces
  styles.css    design tokens and all component styles
scripts/        PWA icon generation
public/         icons, manifest assets
```

## Notes

- All weights are pounds, rounded to 5 lb plate jumps. T3 accessories can go down to 0 lb for
  bodyweight/unweighted work; T1 and T2 have a 5 lb floor.
- Custom T3 exercises start at 45 lb and can be marked as barbell-loaded so plate math is shown;
  the "Barbell" prefix is added automatically.
- Progression is applied only when a session is finished, never mid-set.
- Resets round to the nearest 5 lb with an empty-bar floor.
- URL import fetches the same JSON backup format. Cross-origin hosts need to send CORS headers;
  GitHub Gists and similar raw-file endpoints work, but normal GitHub blob pages do not.
