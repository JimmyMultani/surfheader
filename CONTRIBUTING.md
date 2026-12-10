# Contributing

Thanks for helping out! The full guidelines live in [`AGENTS.md`](AGENTS.md), which applies to people and AI agents alike. The short version:

- **Docs ship with features.** Any user-facing change updates the docs site in `docs/` in the same PR. If a change needs no docs, say why in the PR description.
- **Small PRs.** One concern per PR, titled with Conventional Commits (`feat: Add …`, `fix: …`).
- **Run the checks** before opening a PR: `pnpm compile && pnpm lint && pnpm format:check && pnpm test && pnpm lint:firefox && pnpm test:chrome` (the first time, install Chromium with `pnpm exec playwright install chromium`), plus `pnpm build` in `docs/` for docs changes.
- **Clean room.** Never copy or consult ModHeader's source code.
