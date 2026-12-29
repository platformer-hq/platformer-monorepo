# platformer-monorepo

Platformer admin panel and launcher, along with the code they share. The repository follows the
structure of [monorepo-ai-starter](https://github.com/heyqbnk/monorepo-ai-starter).

- `apps/admin` – admin panel, a Telegram Mini App.
- `apps/launcher` – [launcher](apps/launcher/README.md) opening Platformer applications.
- `nuxt-layers/*` – Nuxt layers shared between the applications.
- `packages/*` – shared TypeScript packages.

## Getting started

Requires Node.js >= 22 and pnpm.

```bash
pnpm install
pnpm admin:dev # or pnpm launcher:dev
```

All commands and project conventions are described in [AGENTS.md](AGENTS.md) (in Russian).
