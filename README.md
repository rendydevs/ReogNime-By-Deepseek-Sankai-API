# ReogNime

**A quiet anime streaming room — powered end-to-end by the Otakudesu API, with a complete backend and an editorial archive.**

ReogNime now opens on the live Otakudesu lineup: ongoing, completed, A–Z, genres, search, weekly schedule, series detail, embedded mirrors and downloads. A second, quieter archive keeps the original AniList-powered discovery and personal library.

![ReogNime streaming home](docs/reognime-home.jpg)

## What changed

The streaming API is no longer a side section. Every documented Otakudesu endpoint now has a real place in the interface:

| Otakudesu endpoint | ReogNime endpoint | Frontend surface |
| --- | --- | --- |
| `GET /anime/home` | `/api/v1/otakudesu/home` | Home `/` — featured ongoing + all ongoing/completed from the home feed |
| `GET /anime/ongoing-anime` | `/api/v1/otakudesu/ongoing` | Ongoing `/ongoing` — full pagination + home |
| `GET /anime/complete-anime` | `/api/v1/otakudesu/completed` | Completed `/completed` — full pagination + home |
| `GET /anime/schedule` | `/api/v1/otakudesu/schedule` | Airing schedule `/schedule` |
| `GET /anime/genre` | `/api/v1/otakudesu/genres` | Genre index `/genres` |
| `GET /anime/genre/:slug` | `/api/v1/otakudesu/genres/:slug` | Genre shelf `/genre/:slug` |
| `GET /anime/anime/:slug` | `/api/v1/otakudesu/anime/:slug` | Series detail `/watch/anime/:slug` |
| `GET /anime/episode/:slug` | `/api/v1/otakudesu/episode/:slug` | Player `/watch/episode/:slug` |
| `GET /anime/search/:keyword` | `/api/v1/otakudesu/search?q=` | Search `/search` + global command palette |
| `GET /anime/batch/:slug` | `/api/v1/otakudesu/batch/:slug` | Batch downloads inside series detail |
| `GET /anime/server/:serverId` | `/api/v1/otakudesu/server/:serverId` | Mirror resolution inside the player |
| `GET /anime/unlimited` | `/api/v1/otakudesu/unlimited` | Complete A–Z index `/all` |

The documented upstream home is `GET /anime/home`. A `/anime/homez` URL returns a 404 from the provider, so ReogNime uses the canonical `/home` endpoint.

## Screens

| Streaming home | Ongoing catalog |
| --- | --- |
| ![Home](docs/reognime-home.jpg) | ![Ongoing](docs/reognime-ongoing.jpg) |

| Complete A–Z index | Weekly schedule |
| --- | --- |
| ![A–Z](docs/reognime-all.jpg) | ![Schedule](docs/reognime-schedule.jpg) |

| Genre index | The ReogNime archive |
| --- | --- |
| ![Genres](docs/reognime-genres.jpg) | ![Archive](docs/reognime-archive.jpg) |

| Search | API reference |
| --- | --- |
| ![Search](docs/reognime-search.jpg) | ![API reference](docs/reognime-api.jpg) |

## What’s inside

### Streaming frontend
- **API-backed home** built from the Otakudesu home feed, with an ongoing feature selector and the complete ongoing/completed lists.
- **Full catalog pages** for ongoing and completed titles, with paging that keeps loading from the provider.
- **Genre index and per-genre shelves**, all 36 genres.
- **A–Z index** over the complete `/unlimited` catalog — 1,900+ titles, filterable locally after one cached request.
- **Dedicated search** and a `⌘K` / `Ctrl K` command palette that both query Otakudesu directly.
- **Series pages** with synopsis, metadata, recommendations, episode list and lazy-loaded batch downloads.
- **Player pages** with quality/server selection, embed resolution, next/previous navigation, episode downloads, and safe fallbacks for offline or frame-blocked mirrors.
- **Airing schedule** grouped by day, with today highlighted.
- Auto-rotating hero, animated progress rails, a quiet title ticker, scroll reveals, soft card motion and page transitions.
- Light/dark themes, responsive layouts from 320px up.
- Self-hosted **Bricolage Grotesque** and **Barlow** — no external font requests.

### The archive
- Original editorial homepage at `/archive` with AniList showcases, moods and a top-rated canon.
- Discovery index at `/discover` with search, formats, seasons, statuses and sorting.
- AniList title pages with cast, characters, related titles and episode tracker.
- Personal library at `/library` with statuses, scores, progress, notes, favourites, statistics, export and undo.
- **Pilihan Hari Ini** at `/hari-ini`: deterministic daily pick, mood of the day, top titles and today's schedule.
- **Rekomendasi Suasana** at `/suasana/:mood`: four mood-first discovery shelves with unique SEO landing pages.
- **Top Anime** at `/top`: rating and most-watched rankings, all genres or one genre at a time, with rating badges on the spotlight and list banners.
- **Mode fokus** on the episode player: full-viewport playback, hidden chrome, Esc to exit.
- The streaming navigation keeps **Top** close at hand; the remaining archive links live in the footer.

### Backend
- Express 5 REST API under `/api/v1`.
- Normalized Otakudesu API under `/api/v1/otakudesu`; all responses wrapped in `{ data, meta }`.
- 30 upstream requests/minute hard guard (provider limit: 45), in-flight deduplication, stale-while-error cache, per-endpoint TTLs and a small cache cap.
- Artwork repair against the current Otakudesu sitemap, plus designed typographic fallbacks.
- **HD hero artwork:** exact-title Kitsu covers (3360×800) are fetched lazily through `/api/v1/artwork`, with a 1920×700 quality gate and a seven-day server cache. AniList and provider artwork are fallbacks.
- **Image resilience:** if an allowlisted AniList, Kitsu, WordPress or Otakudesu image fails in the visitor browser, the poster retries once through `/api/v1/image`; the server validates the host/content type/size, caches bytes, and falls back to the typographic poster if that also fails.
- Streaming URLs are sanitized; video is embedded from third-party mirrors and never proxied or stored.
- Zod validation, structured errors, CORS, Helmet, compression, request logging and OpenAPI 3.1.
- Local AniList archive API and persistent single-profile library.

### Stack
React 19 · TypeScript · Vite 8 · React Router 7 · Lucide · Express 5 · Zod 4 · Sharp · [Otakudesu API](https://www.sankavollerei.web.id/anime/) by Sanka Vollerei

## Quick start

Requires **Node 20.19+**.

```bash
npm install
npm run dev
```

| Service | URL |
| --- | --- |
| Web app | http://localhost:5173 |
| Streaming home | http://localhost:5173/ |
| Ongoing / Completed | http://localhost:5173/ongoing · `/completed` |
| Search | http://localhost:5173/search |
| Top anime | http://localhost:5173/top |
| REST API | http://localhost:8787/api/v1 |
| Otakudesu API | http://localhost:8787/api/v1/otakudesu/home |
| API docs | http://localhost:5173/developers |
| OpenAPI spec | http://localhost:8787/api/v1/openapi.json |

The Vite dev server proxies `/api` to Express. Express also serves `/media` for the local AniList archive assets.

### Production

```bash
npm run build
npm start
```

`npm start` serves the built SPA and API together on port `8787`.

### Deploy to Vercel

The repo is ready for Vercel: the SPA is built by Vite and the Express API runs as one function through [`api/index.js`](api/index.js). [`vercel.json`](vercel.json) wires the build, function and SPA fallback.

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import it at [vercel.com/new](https://vercel.com/new). Keep the root directory as `.`; Vercel reads `vercel.json` (Vite, `npm run build`, `dist`).
3. Add optional environment variables in **Settings → Environment Variables**:
   - `CORS_ORIGIN` only if another origin will call the API.
   - `OTAKUDESU_API_BASE` / `OTAKUDESU_SITEMAP_URL` only if the provider moves.
   - Do **not** set `VITE_API_BASE_URL`; the browser uses the same-origin `/api/v1`.
4. Deploy. The API is available at `https://your-project.vercel.app/api/v1`, OpenAPI at `/api/v1/openapi.json`, and the UI at `/`.

With the CLI:

```bash
npx vercel --prod
```

To reproduce the Vercel environment locally (functions + SPA rewrites):

```bash
npx vercel dev --local
```

**Provider network note:** the public Otakudesu API sometimes returns HTTP 403 to datacenter IPs such as Vercel Functions. The SPA handles this automatically: if the server-side watch request fails, the visitor's browser fetches the public provider payload directly and posts it to `POST /api/v1/otakudesu/relay`, where the normal server normalizers (including artwork repair) run. The relay accepts only known endpoint names, has a 2 MB body limit, and is rate-limited. To disable this fallback, point `OTAKUDESU_API_BASE` at a reachable proxy or host the API where the provider is accessible.

**Vercel storage caveat:** the archive library is a single local JSON profile. On Vercel it is written to `/tmp/reognime-library.json`, starts empty on each fresh function instance; a one-time seed marker clears legacy demo entries from `/tmp`. It resets on a cold start or redeploy. For a persistent personal library, point `LIBRARY_FILE` at a writable persistent volume or move `LibraryStore` to a database/KV; alternatively host the Express API on a persistent service and set `VITE_API_BASE_URL` to it. The in-memory upstream cache also resets with the function instance.

### Analytics & monitoring

Traffic tracking uses the public **Google Tag Manager** container `GTM-54X7Q2RH`, hardcoded in [`client/src/lib/analytics.ts`](client/src/lib/analytics.ts). No Vercel environment variable and no paid analytics plan is required.

The app:
- loads the GTM container in production;
- pushes a `page_view` dataLayer event on every React Router navigation;
- sends `page_title`, `page_location`, and `page_path`.

To finish the GA4 reporting setup in GTM:

1. Create/open the GA4 property and copy its **Measurement ID** (`G-XXXXXXXXXX`).
2. In GTM, add a **GA4 Configuration** tag with that Measurement ID and an Initialization/All Pages trigger.
3. Add three **Data Layer Variables**: `page_title`, `page_location`, `page_path`.
4. Add a **GA4 Event** tag named `page_view`, with those three parameters, triggered by the **Custom Event** `page_view`.
5. Submit and **Publish** the GTM container (saving alone is not enough).
6. Open GA4 → **Realtime** and navigate the site.

If the container already sends GA4 page views on All Pages, remove that duplicate page-view tag and use the custom `page_view` trigger instead; otherwise the first page may be counted twice. Vercel **Logs / Observability** remains the place to monitor API failures and function performance. GTM/GA4 is cookie-based and may require a consent notice; ad blockers can reduce reported traffic.

### A fresh archive list

The archive now starts with an empty library. `server/data/library.json` contains no demo entries; a fresh server creates the file as an empty library. Streaming usage is stateless and is not stored in the library.

## The Lembut interface

The current interface is a soft paper layout with a few clear rules:

- **Bricolage Grotesque** for display, **Barlow** for reading, **IBM Plex Mono** for small metadata;
- warm paper by default, with a full dark palette available from the header;
- generous spacing, gentle cards, thin rules, and no glass or hard offset frames;
- a large but quiet home title, one featured title, a small ticker, and the catalog below;
- a four-item mobile dock for Beranda, Tayang, Cari and Daftar;
- a faint peacock-feather line drawing in the hero as the ReogNime watermark.

Core design tokens live at the end of [`client/src/styles.css`](client/src/styles.css). The mobile dock is intentionally hidden on the episode player so the video and focus mode remain uninterrupted.

## Otakudesu API

All watch responses are normalized and cached. The global API rate limit is separate from the upstream guard.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/otakudesu/home` | Ongoing + completed lists and a featured title |
| `GET` | `/api/v1/otakudesu/ongoing?page=1` | Paginated ongoing titles |
| `GET` | `/api/v1/otakudesu/completed?page=1` | Paginated completed titles |
| `GET` | `/api/v1/otakudesu/schedule` | Titles grouped by weekday |
| `GET` | `/api/v1/otakudesu/search?q=frieren` | Search titles |
| `GET` | `/api/v1/otakudesu/genres` | All 36 genres |
| `GET` | `/api/v1/otakudesu/genres/:slug?page=1` | Paginated genre shelf |
| `GET` | `/api/v1/otakudesu/anime/:slug` | Full series detail + episodes + recommendations |
| `GET` | `/api/v1/otakudesu/episode/:slug` | Episode, servers, downloads, prev/next |
| `GET` | `/api/v1/otakudesu/batch/:slug` | Batch qualities and mirrors |
| `GET` | `/api/v1/otakudesu/server/:serverId` | Resolve a mirror to an embed URL |
| `GET` | `/api/v1/otakudesu/unlimited` | Complete A–Z catalog |
| `GET` | `/api/v1/otakudesu/status` | Cache size and upstream quota state |

### Try it

```bash
# Home feed used by the actual homepage
curl http://localhost:8787/api/v1/otakudesu/home

# Current ongoing shelf, page 2
curl "http://localhost:8787/api/v1/otakudesu/ongoing?page=2"

# Search with a slash in the title
curl "http://localhost:8787/api/v1/otakudesu/search?q=Fate%2FZero"

# Resolve the series and then inspect an episode
curl http://localhost:8787/api/v1/otakudesu/anime/sousou-frieren-sub-indo
curl http://localhost:8787/api/v1/otakudesu/episode/snf-episode-1-sub-indo
```

The human-readable API reference lives at `/developers`; machine-readable OpenAPI is at `/api/v1/openapi.json`.

## The watch layer

A few details that make the integration behave:

- **Normalised data.** Upstream keys, marketing suffixes (`Subtitle Indonesia`, `(Episode 1 – 28)`) and inconsistent fields are cleaned into one stable model.
- **Home is the real home.** The root page consumes `/home` directly — not a separate mock list — and renders every ongoing/completed title it returns.
- **Image repair.** Legacy covers point at a Cloudflare-protected host. The server reads the current Otakudesu series sitemap and maps legacy filenames/titles to current WordPress CDN artwork. Unresolved covers become typographic posters.
- **Quota safety.** 30 upstream calls/minute, request deduplication, per-endpoint TTLs, stale fallback and a 220-entry cache.
- **Player mirrors.** Priority is `vidhide` → `filelions` → `filedon` → `mega`, so mobile-friendly VidHide is selected first. Mega remains available as a manual fallback and often has a cleaner player, but may fail on some mobile browsers. Known frame-blocking `desustream` mirrors are never silently embedded; the player offers a new-tab fallback and a retry. Ads inside the video iframe are controlled by the third-party host; ReogNime cannot remove them without breaking the player. Sandboxing the iframe was tested and VidHide detects it and refuses playback, so the player stays unsandboxed.
- **No video hosting.** ReogNime embeds third-party mirrors. It does not proxy, download or store video files.

### Known limitations

- Otakudesu is a third-party, unofficial provider. HTML/API/mirrors can change without notice.
- Images, episodes and embeddability can vary by region and mirror.
- The sitemap repair covers current/recent titles; older covers may fall back to typographic artwork.
- Provider quota is an in-process guard; use a shared limiter if you run multiple API instances.

## Archive API (AniList-powered)

The original archive API is still available for the `/archive`, `/discover`, `/anime/:id` and `/library` surfaces.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/home` | Editorial archive home |
| `GET` | `/api/v1/anime` | Search/filter the 45-title archive |
| `GET` | `/api/v1/anime/:id` | Archive detail |
| `GET` | `/api/v1/anime/:id/episodes` | Episode index |
| `GET` | `/api/v1/anime/:id/related` | Related titles |
| `GET` | `/api/v1/search/suggestions` | Archive typeahead |
| `GET` | `/api/v1/random` | Random archive title |
| `GET` | `/api/v1/edition` | Daily edition: greeting, mood, pick, top titles |
| `GET` | `/api/v1/moods` | Four mood clusters with curated archive recommendations |
| `GET` | `/api/v1/genres`, `/filters`, `/meta` | Reference data |
| `GET/POST` | `/api/v1/library` | Read/create personal archive list |
| `GET/PATCH/DELETE` | `/api/v1/library/:animeId` | Read/update/remove an entry |
| `GET` | `/api/v1/library/stats`, `/library/export` | Statistics and JSON export |

## Configuration

Copy `.env.example` and adjust as needed. Server variables are read at runtime; Vite variables are baked at build time.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8787` | Express port |
| `HOST` | `0.0.0.0` | Bind address |
| `CORS_ORIGIN` | reflect request origin | Comma-separated allowed origins |
| `LIBRARY_FILE` | `server/data/library.json` (`/tmp/reognime-library.json` on Vercel) | Archive library file |
| `MESSAGES_FILE` | `server/data/messages.json` (`/tmp/reognime-messages.json` on Vercel) | Hidden two-way admin thread store |
| `ADMIN_PASSWORD_HASH` | built-in scrypt hash | Optional `salt:hash` override for `/admin` |
| `VITE_API_BASE_URL` | `/api/v1` | Frontend API base |
| `OTAKUDESU_API_BASE` | `https://www.sankavollerei.web.id/anime` | Public Otakudesu provider base |
| `OTAKUDESU_SITEMAP_URL` | `https://otakudesu.or.at/series-sitemap.xml` | Artwork repair sitemap |

## Android app

![ReogNime Android app](docs/reognime-android.png)

The repository includes a Capacitor Android app in [`android/`](android/README.md). It bundles the Vite frontend locally and uses the production API, with a native splash, dark system bars, back-button handling and safe-area padding.

```bash
export JAVA_HOME=/path/to/jdk-21
export ANDROID_HOME=/path/to/Android/sdk
npm run android:build
# android/app/build/outputs/apk/debug/app-debug.apk
```

The build reads `client/.env.android`, which points at `https://www.reognime.site/api/v1`. Use `npm run android:sync` after changing the web client. Debug APKs are for direct testing; configure your own release keystore for Play Store distribution.

## Crypto donations

The header heart, mobile menu, and footer open a **Dukung ReogNime** popup. It supports Indonesian QRIS/e-wallet donations through a hosted provider page, plus crypto:

1. **Rupiah / QRIS** — recommended: [Saweria](https://saweria.co/) or [Trakteer](https://trakteer.id/). The provider hosts the payment page and handles QRIS, e-wallets, and bank transfer; ReogNime never displays a personal account number.
2. **Crypto provider** — recommended: [NOWPayments](https://nowpayments.io/) (crypto donation page, many chains, no donation API code required). Any provider URL works; the popup just links out.
3. **Direct crypto wallets** — BTC, ETH, USDT TRC-20, and SOL. The popup shows a QR code and copy button for the selected wallet.

Set these **Vite** variables in `.env` locally and in Vercel → Settings → Environment Variables for production. Redeploy after changing them.

| Variable | Purpose |
| --- | --- |
| `VITE_DONATION_IDR_PROVIDER_NAME` | Label for the Indonesian provider card (default `Saweria`) |
| `VITE_DONATION_IDR_URL` | Saweria/Trakteer donation page URL |
| `VITE_DONATION_IDR_NOTE` | Payment methods shown under the provider name (default `QRIS, e-wallet, transfer bank`) |
| `VITE_DONATION_PROVIDER_NAME` | Label shown on the crypto provider card (default `NOWPayments`) |
| `VITE_DONATION_PROVIDER_URL` | Hosted donation page; only `http://` or `https://` URLs are used |
| `VITE_DONATION_BTC` | Public Bitcoin address |
| `VITE_DONATION_ETH` | Public Ethereum address |
| `VITE_DONATION_USDT_TRC20` | Public USDT Tron TRC-20 address |
| `VITE_DONATION_SOL` | Public Solana address |

The popup only displays channels that are configured. If none are set, it shows a safe empty state and a chat shortcut. QRIS is displayed by the hosted provider page, not as a static personal QR image on ReogNime. **Never put a private key or seed phrase in these variables.** Vite variables are public in the browser bundle; only public receiving addresses belong there.

## Admin message queue

The hidden admin workspace lives at `/admin`; it is intentionally absent from navigation, `robots.txt`, and the sitemap. Sign-in uses HTTP Basic credentials verified server-side against a scrypt password hash, and the endpoints are rate-limited. There is no admin cookie/session: the password is held only in the admin tab's memory and re-entered after a refresh.

Visitors can press **Hubungkan ke admin** in the chat widget. That creates a two-way thread with a random 256-bit browser token (only its hash is stored on the server). Admin replies, thread status, and resolved notices are delivered through the thread API; the visitor tab polls for new messages.

The bot only answers the explicit quick-topic buttons. Any free-form message is forwarded straight to an admin thread, avoiding FAQ keyword collisions. Once a thread is open, the bot is silent; the visitor gets one system acknowledgement, **“Baik, tunggu ya. Pesan Anda akan diteruskan ke admin.”**, and the header switches to Admin ReogNime.

Admin can reply, mark a thread resolved, reopen it, or delete it. A resolved thread appends the notice **“Pesan ini ditandai selesai oleh admin.”** The chat widget keeps an open conversation in `localStorage` for 7 days, so a visitor can leave, come back, and find replies. Once resolved, the visitor sees the notice; after **3 minutes** the widget clears the cached conversation and returns to the normal NimeBot view with the **Hubungkan ke admin** button again. The queue stores the originating page path, but no IP address or contact data.

> **Persistence note:** the default queue is a JSON file. On Vercel only `/tmp` is writable, so the queue is ephemeral across cold starts/instances. For a durable production queue, point `MESSAGES_FILE` at persistent storage or replace the store with a database. The admin UI shows a warning when it detects Vercel's ephemeral storage.

## Project structure

```
.
├── api/
│   └── index.js             # single Vercel Function wrapping the Express app
├── client/
│   └── src/
│       ├── components/      # layout, Otaku cards/posters, command search, downloads, library dialog
│       ├── context/         # theme, toast, archive library state
│       ├── lib/             # API client, hooks, formatting, media helpers
│       ├── pages/           # home, ongoing/completed, genres, top, A–Z, search,
│       │                    # schedule, series, player, archive, discovery, library, admin, API
│       └── styles.css       # complete design system
├── server/
│   ├── app.js               # Express factory and routes
│   ├── index.js             # server entry
│   ├── openapi.js           # OpenAPI 3.1 document
│   ├── routes/otakudesu.js  # normalized watch endpoints
│   ├── lib/otakudesu.js     # upstream client, cache, guard, image repair, normalizers
│   ├── lib/catalog.js       # archive catalog + search
│   ├── lib/library.js       # archive library store
│   ├── lib/threads.js       # token-protected two-way chat threads
│   ├── lib/adminAuth.js     # scrypt Basic-auth guard for /admin
│   ├── data/anime.json      # local AniList archive catalog
│   └── data/library.json    # archive library
├── public/media/            # local archive artwork
├── public/sitemap.xml       # generated SEO sitemap
├── public/robots.txt        # crawl rules
├── public/og-reognime-2026.jpg # social preview image
├── vercel.json              # Vercel build, function and SPA routing
└── docs/                    # screenshots
```

## SEO & Search Console

The site ships with the technical SEO basics:

- `public/robots.txt` allows public pages and points to the sitemap.
- `public/sitemap.xml` contains the static pages, including `/top`, all current streaming series, genres, and archive titles.
- `client/index.html` has the canonical site description, Open Graph/Twitter cards, and `WebSite`/`Organization` JSON-LD.
- Each SPA route updates its `<title>`, description, canonical URL, Open Graph URL/image, and robots directive. Anime pages add `TVSeries` JSON-LD; episode pages add `TVEpisode`; the Top page adds an `ItemList`.
- `client/src/lib/seo.ts` is the single place for per-route and dynamic metadata.

### Submit to Google

1. Open [Google Search Console](https://search.google.com/search-console).
2. Add a **Domain** property for `reognime.site` (this covers both apex and `www`).
3. Google gives a DNS TXT record like `google-site-verification=...`. Add it in **Domainesia → DNS Management** as a `TXT` record with name `@`.
4. Verify, then submit `https://www.reognime.site/sitemap.xml`.
5. Use **URL Inspection** for `/`, `/ongoing`, and a few anime pages, then request indexing if they are not indexed.
6. After a few days, check **Performance → Queries/Pages** to see which keywords already bring impressions. Improve titles/descriptions around those queries.

Bing Webmaster Tools can import the site directly from Google Search Console.

### Refresh the sitemap

The sitemap is generated from the current provider catalog and committed as a static file, because Vercel Functions are blocked from fetching the provider:

```bash
npm run seo:sitemap
```

Run it when the catalog changes significantly, then commit `public/sitemap.xml`. It currently contains **1,997 URLs**, including `/top`. The generator needs a network that can reach the Otakudesu API; your local Mac works.

### What “muncul di kolom pencarian” means

Google Autocomplete suggestions cannot be forced from a website. They follow query popularity and Google's own signals. Technical SEO gets pages indexed; to improve discoverability:

- Keep adding unique synopsis/episode content and update ongoing pages regularly.
- Use natural phrases such as “nonton anime sub indo”, “anime ongoing”, “jadwal anime”, and the actual anime title in titles/descriptions; avoid keyword stuffing.
- Build internal links between genres, anime, episode lists, and related recommendations.
- Share new pages on social media/forums and earn legitimate backlinks.
- Use Search Console queries to target titles that already receive impressions.
- Be patient: indexing can take days, and ranking/autocomplete takes weeks to months.

The metadata is applied client-side because this is a Vite SPA. Google renders JavaScript, but for maximum control over social previews and non-JS crawlers, the next step would be prerendering/SSR of the HTML routes.

## Tests

```bash
npm test        # 23 API, provider, relay, artwork, and Vercel-adapter tests
npm run typecheck
npm run build
```

## Design notes

- **Bricolage Grotesque** for display, **Barlow** for the interface, and **IBM Plex Mono** for small labels. All self-hosted.
- Warm paper, ink and terracotta palette with a muted sage secondary.
- Rounded poster cards, soft panels, hairline rules, generous negative space.
- An auto-advancing featured pick (pauses on hover/focus), progress rails, a moving on-air ticker, staggered card entrances and scroll reveals.
- **Top Anime** presents rating and popularity leaderboards, with an accessible all-genre/per-genre filter and rating badges on banner artwork.
- All motion respects `prefers-reduced-motion`; content remains fully visible without animation.
- Kitsu artwork enrichment supplies 3360×800 hero covers, matched by title and gated to at least 1920×700; AniList remains the fallback for cards, and the provider artwork remains the last fallback.
- Dedicated typographic cover fallback so missing provider artwork never looks broken.
- Dark mode is a complete palette, not an inverted filter.
- The default is light paper; the header toggle switches to the dark palette.
- Footer signature: **made by aldi with love**. The Otakudesu API data credit is intentionally retained.

## Security & scope

- The archive library API has **no authentication**. Put it behind auth before exposing it publicly.
- Streaming metadata is proxied; video streams are embedded from third-party hosts and are not stored or relayed by ReogNime.
- Provider quota guarding is in-memory and per-instance.
- Otakudesu data and video belong to their respective rights holders. Respect the provider’s terms and the rights of the works being linked.
- Archive metadata and artwork come from AniList; hero banners can be upgraded by Kitsu. The same rights caveat applies.

---

Made by aldi with love. Set in Bricolage Grotesque & Barlow.
