# Moovo App

Expo app for web, iOS, and Android — the **base shell** for Moovo.

The marketplace domain (listings, buy/sell, shops, search) is built on top of
this base (see `HANDOFF.md` in the repo root). Right now the home screen is a
placeholder.

## What's here

- Provider tree: `OxyProvider` + `BloomThemeProvider` + `ImageResolverProvider` (`app/_layout.tsx`)
- Oxy SSO callback bootstrap (`app/+html.tsx`)
- API client with bearer-token injection (`lib/api/client.ts`)
- TanStack Query + Zustand stores
- NativeWind 5 (Tailwind v4 + postcss) theming via Bloom
- Sidebar shell, settings area, i18n (en/es)
- Push + web-push notification setup (`lib/hooks/use-notification-setup.ts`)

## Main routes

- `app/(app)/index.tsx` — home (placeholder)
- `app/(app)/notifications.tsx` — notification feed
- `app/(app)/settings/*` — settings area

## Development

```bash
# from repo root
bun run dev:app

# from packages/frontend
bun start
```

Platform targets:

```bash
bun run web
bun run ios
bun run android
```

## API config

Configured in `lib/config.ts` (respects `EXPO_PUBLIC_API_URL`). Production API:
`https://api.moovo.now`.

## Search engines

The export is one `index.html`, so `worker/` decides what each path answers:
app routes (read from `app/`) get the shell, and only `/` is indexable, with its
head and pre-mount body in `worker/seo.js`. Everything else is `public/404.html`
with a 404. `robots.txt`, `llms.txt` and `sitemap.xml` are files in `public/`;
update the sitemap's `lastmod` when the home page copy changes.

## Build

```bash
bun run build   # Expo web export -> dist/
```
