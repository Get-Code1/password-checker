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
  network.
- **`output: 'export'` must keep working.** Run `npm run build` before
  calling a phase done — it must produce a static `out/` directory. Avoid
  any App Router feature that requires a server (Server Actions, dynamic
  route handlers, cookies, middleware/proxy).
- **Read `localStorage`/`window` only inside `useEffect`** (or other
  client-only lifecycles) since pages are prerendered at build time.

## Directory map

```
src/
  app/            # layout.tsx, page.tsx (single page), globals.css
  components/     # PasswordDisplay, ModeToggle, PasswordOptions,
                  # PassphraseOptions, StrengthMeter, HistoryPanel
  lib/            # crypto.ts, generatePassword.ts, generatePassphrase.ts,
                  # strength.ts, wordlist.ts, storage.ts
  hooks/          # useLocalStorage.ts, usePasswordGenerator.ts
  types/          # shared TS types
```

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

## localStorage schema

Versioned keys, bump the `vN` suffix on breaking shape changes:

- `pwgen:settings:v1` — last-used mode + both option sets.
- `pwgen:historyEnabled:v1` — boolean, default `false` (opt-in).
- `pwgen:history:v1` — array of `{ value, createdAt, entropyBits }`, capped
  at 10 entries (FIFO), only written while history is enabled.

## Wordlist provenance

`src/lib/wordlist.ts` bundles the EFF long wordlist (7,776 words), sourced
from the Electronic Frontier Foundation, licensed CC BY 3.0. Attribution is
kept as a comment at the top of the file. Fetched once at development time;
never fetched at runtime.

## Git workflow for this project

- Branch: `claude/password-generator-strength-mp6wu4`.
- Commit after each working milestone/phase; push the branch after each
  commit. Do not push to `main` directly (session policy) — open a PR when
  the user asks for one.

## Browser test checkpoints

Each phase ends with: `npm run build` → serve `out/` statically → drive it
headlessly with the pre-installed Playwright/Chromium → screenshot +
assert key DOM state. Scripts for this are throwaway (scratchpad only, not
committed).

## Phase status

- [x] Phase 1 — Scaffold & shell
- [ ] Phase 2 — Generation engine
- [ ] Phase 3 — Passphrase mode
- [ ] Phase 4 — Strength meter
- [ ] Phase 5 — Preferences & history
- [ ] Phase 6 — Polish
