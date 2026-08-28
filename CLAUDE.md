@AGENTS.md

# Password Generator — Project Conventions

Static, client-only password/passphrase generator with a live entropy-based
strength meter. Next.js App Router + TypeScript + Tailwind, `output: 'export'`.
No backend, no network calls at runtime, no analytics.

## Hard constraints (do not violate)

- **Web Crypto only.** All randomness goes through `src/lib/crypto.ts`
  (`randomInt`, `secureShuffle`). Never use `Math.random()` anywhere in the
  generation path.
- **Nothing leaves the browser.** No `fetch` calls at runtime, no analytics,
  no telemetry. Generated passwords/passphrases and history never cross the
  network. A user-initiated local file download (history export, via
  `Blob` + `URL.createObjectURL`) is not a network call and doesn't
  violate this — it's a save-to-disk the user asked for, same as Copy.
- **`output: 'export'` must keep working.** Run `npm run build` before
  calling a phase done — it must produce a static `out/` directory. Avoid
  any App Router feature that requires a server (Server Actions, dynamic
  route handlers, cookies, middleware/proxy).
- **Read `localStorage`/`window` only inside `useEffect`** (or other
  client-only lifecycles) since pages are prerendered at build time.
- **Never persist a checked password.** The value typed into Check mode
  (`CheckPassword`) is very likely a real, already-in-use credential —
  unlike a freshly generated one, it must never reach `localStorage`,
  history, or any other persisted state. It lives in plain `useState` in
  `page.tsx` and is explicitly cleared the moment mode changes away from
  `"check"` (see `handleModeChange`) — don't lift it into
  `usePasswordGenerator`/`useLocalStorage` or let it survive a mode
  switch.

## Directory map

```
src/
  app/            # layout.tsx, page.tsx (single page), globals.css
  components/     # PasswordDisplay, ModeToggle, PasswordOptions,
                  # PassphraseOptions, CheckPassword, StrengthMeter,
                  # HistoryPanel
  lib/            # crypto.ts, generatePassword.ts, generatePassphrase.ts,
                  # strength.ts, wordlist.ts, storage.ts,
                  # keyboardAdjacency.ts, commonPasswords.ts
  hooks/          # useLocalStorage.ts, usePasswordGenerator.ts
  types/          # shared TS types
```

Three modes, one `GeneratorMode`: `"password"`, `"passphrase"`, `"check"`.
Check mode swaps `PasswordDisplay` for `CheckPassword` (a text input,
type="password" with a Show/Hide toggle) and feeds the same shared
`StrengthMeter` from a different entropy source — see below.

## Conventions

- TypeScript strict mode; function components only.
- Tailwind utility-first; no CSS modules, no styled-components. Shared
  colors/tokens live in `globals.css` as CSS variables under `@theme inline`.
- State via React hooks only — no external state management library.
- Keep components presentational where practical; orchestration (settings,
  auto-regenerate effects) lives in `hooks/usePasswordGenerator.ts`.
- Accessibility: visible `:focus-visible` outline (global, in `globals.css`),
  `prefers-reduced-motion` respected globally, strength meter conveys
  meaning via text label + color (never color alone), `aria-live="polite"`
  on the password output and strength readout.

## Strength scoring (keep the UI's claims consistent with this)

- **Password entropy:** pool size = size of the union of toggled charsets
  (after ambiguous-character exclusion, if enabled).
  - Normal sampling: `entropy = length * log2(pool)`.
  - "No repeated characters" enabled: `entropy = Σ log2(pool - i)` for
    `i` in `[0, length)` — permutation entropy, since sampling without
    replacement shrinks the space as characters are used.
- **Passphrase entropy:** `wordCount * log2(wordlist.length)`, plus
  `log2(100)` if a 2-digit trailing number is enabled. Separator choice and
  capitalisation are structural, not counted as attacker-facing entropy.
- **Label bands** (bits): `<28` Very weak, `<36` Weak, `<60` Fair, `<80`
  Strong, `>=80` Very strong. Tune in `lib/strength.ts` only — keep the
  thresholds in one place.
- **Crack-time estimate:** `2^entropy / (2 * guessesPerSecond)`, with
  `guessesPerSecond` a labelled constant in `lib/strength.ts` (currently a
  stated "10^10 guesses/sec offline attack" assumption, shown in the UI —
  update the UI copy if the constant changes).
- The meter always recomputes from the current settings/output on every
  regenerate — never shows a cached/example number.
- **Check-mode entropy is different in kind, not just source.** There are
  no generator settings to read for a user-typed password, so
  `estimateEntropyFromString` (in `lib/strength.ts`) infers the pool from
  which character classes the *string itself* uses (reusing
  `CHARSETS` exported from `generatePassword.ts`), same union-of-pools
  math as the settings-driven version.
  - **Length is discounted for predictable patterns** before multiplying
    by the pool: `periodicLength` catches a whole string built from one
    repeated unit (`"0000...0"`, `"abcabcabc"`) and scores it by the
    unit's length instead of the full length; `collapseRuns` catches
    runs of 3+ identical, arithmetic-sequential (`"0000"`, `"abcd"`,
    `"4321"`), or keyboard-adjacent characters (`"qwerty"`,
    `"1qaz2wsx"` — via `lib/keyboardAdjacency.ts`'s hardcoded QWERTY
    row/column table, since these aren't sequential in code-point terms)
    and flattens each run to a fixed 2-character credit. These exist
    because a naive charset-variety estimate rates
    `"0000000000000000000000000000000000000000"` as "Very strong" —
    it's long and numeric, but trivially guessable.
  - **Common passwords are checked separately, not folded into the bits
    math.** `lib/commonPasswords.ts` is a small, hand-compiled,
    high-confidence set of widely-known breached passwords (deliberately
    not a large wordlist — pure digit/keyboard patterns are already
    caught above, so this only needs the words/names pattern-detection
    can't reach). `isCommonPassword` checks case-insensitively and with
    trailing digits stripped (`"dragon99"` → `"dragon"`). A hit forces
    `computeStrength(0)` in `page.tsx` regardless of what the charset
    math says — a "clever" capitalization or trailing digit on a common
    password shouldn't score as strong — and renders as a distinct
    `warning` on `StrengthMeter`, separate from the general `caveat`.
  - This still can't see dictionary words in general or the long tail of
    breached passwords beyond the small blocklist. The UI always renders
    the result with a `caveat` prop on `StrengthMeter` saying so — don't
    drop that caveat if you touch `CheckPassword`/`page.tsx`, and update
    its wording if you extend what the estimate catches.

## Gotchas found along the way

- **Random values and prerendering don't mix.** `output: 'export'` still
  prerenders Client Components to static HTML at build time. Any state
  seeded from `generatePassword`/`generatePassphrase` (or anything else
  backed by `crypto.getRandomValues`) will differ between that prerendered
  HTML and the client's first render, causing a React hydration mismatch
  (error #418). Fix pattern used in `usePasswordGenerator`: gate the first
  real generation behind a `mounted` flag set in a `useEffect`, so the
  prerendered HTML and the first client render both show the same
  placeholder/empty state, and the real value only appears after mount.
- `react-hooks/set-state-in-effect` (a stricter ESLint rule bundled with
  this Next.js version) flags `setState` inside `useEffect` even for the
  legitimate `mounted`-flag pattern above — that one call is exempted with
  a scoped `eslint-disable-next-line` and a comment explaining why. Derived
  values (like the generated password itself) should use `useMemo`, not an
  effect + `setState`, to satisfy this rule and avoid an extra render.

## localStorage schema

Versioned keys, bump the `vN` suffix on breaking shape changes:

- `pwgen:settings:v1` — last-used mode + both option sets.
- `pwgen:historyEnabled:v1` — boolean, default `false` (opt-in).
- `pwgen:history:v1` — array of `{ id, value, createdAt, entropyBits }`,
  capped at 10 entries (FIFO), only written while history is enabled.
  `id` is `crypto.randomUUID()` (used for React keys, not as security
  randomness).
- `historyToCsv` (also in `lib/storage.ts`) turns the current history into
  an RFC-4180-escaped CSV string for the "Export history" download in
  `HistoryPanel` — escaping matters since generated symbols can include
  `,`/`"`. The download itself is a local `Blob` + `URL.createObjectURL`,
  never a network request.

All three are read via the generic `hooks/useLocalStorage.ts`, which
follows the same `mounted`-style pattern as password generation: state
starts at the default (matching the prerendered HTML) and only picks up
the real stored value in a `useEffect` after mount, then a second effect
persists changes back once that initial load has happened (guarded by an
internal `hydrated` flag, so it never fires before the load completes and
clobbers real stored data with the default).

## Wordlist provenance

`src/lib/wordlist.ts` bundles the EFF long wordlist minus 4 hyphenated
compound words (7,772 words), content from the Electronic Frontier
Foundation, licensed CC BY 3.0. Attribution is kept as a comment at the top
of the file. Direct fetches to eff.org were blocked by this session's
network egress policy, so the list was sourced via the `diceware-wordlist-en-eff`
npm package (ISC-licensed wrapper around the same EFF word data) and the
word array vendored in — it's a dev-time source, not a runtime dependency
(not in `package.json`). Never fetched at runtime.

## Git workflow for this project

- Branch: `claude/password-generator-strength-mp6wu4`.
- Commit after each working milestone/phase; push the branch after each
  commit. Do not push to `main` directly (session policy) — open a PR when
  the user asks for one.

## Browser test checkpoints

Each phase ends with: `npm run build` → serve `out/` statically → drive it
headlessly with the pre-installed Playwright/Chromium → screenshot +
assert key DOM state. Scripts for this are throwaway (scratchpad only, not
committed). The Phase 6 pass added an `axe-core` sweep (light/dark ×
desktop/mobile, both modes, history populated) — 0 violations at time of
writing; re-run it after UI changes since it's not part of `npm run lint`.

## Phase status

- [x] Phase 1 — Scaffold & shell
- [x] Phase 2 — Generation engine
- [x] Phase 3 — Passphrase mode
- [x] Phase 4 — Strength meter
- [x] Phase 5 — Preferences & history
- [x] Phase 6 — Polish (project complete)
- [x] Post-launch — "Check my password" mode (paste an existing password,
      get the same strength readout via a string-based entropy estimate;
      never persisted anywhere)
- [x] Post-launch — keyboard-walk detection + common-password blocklist
      in the check-mode estimate (`lib/keyboardAdjacency.ts`,
      `lib/commonPasswords.ts`)
- [x] Post-launch — "Export history" as a CSV download from
      `HistoryPanel` (`historyToCsv` in `lib/storage.ts`)
