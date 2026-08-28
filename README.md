# Password Generator

A static, local-running password and passphrase generator with a live,
entropy-based strength meter. Built with Next.js (App Router) + TypeScript +
Tailwind, exported as static files (`output: 'export'`) — no backend, no
network calls, no analytics. All randomness comes from the Web Crypto API.

See `CLAUDE.md` for project conventions and build status.

## Development

```bash
npm install
npm run dev
```

## Build (static export)

```bash
npm run build
```

Outputs a static site to `out/`, deployable to any static host.
