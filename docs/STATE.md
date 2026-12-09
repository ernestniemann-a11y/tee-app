# TEE: current state

Last updated: 2026-12-09

## Current goal

Rebuild TEE's content, following `docs/PLAN.md`:

1. Clear out the current Prompt Maker wording, the 4 lessons and the 10 sample listings.
2. Build Prompt Maker v2, based on the student's exact class.
3. Set up the Education structure (course catalog, lesson format, data files, lab types).
4. Fill Exploration with real listings from links and screenshots the user sends.
5. Carry on writing lessons.

## Blockers

- **`docs/PLAN.md` is waiting for the user's approval.** No rebuild work starts before that. The file is not committed yet.
- Uploads from this computer are slow and can fail for files of about 5 MB. See "Commands and gotchas".

## Next steps

1. Get the user's answer on the plan and on the course catalog inside it.
2. Commit `docs/PLAN.md` once approved.
3. Phase 0 of the plan: make the `rebuild` branch from `main`, empty the content, split the tests and the course files.
4. Draw the Prompt Maker v2 mockup for approval before building it.

## In progress

- **Lesson 1 video going live.** The `lesson-videos` branch was pushed on 2026-12-09 after the connection improved. It holds the video commit (`46722e7`) and the project notes. Next: pull request into `main`, checks, merge, then confirm the video plays at `https://teeapp.vercel.app/live/#/learn/what-is-ai/what-is-ai-really`. The user asked for the video on `/live`, so this merge has their go-ahead.

## Done

- **Hosting moved from GitHub Pages to Vercel** (pull request #3, merged into `main` on 2026-12-03, commit `57d0d88`).
- **Coming soon page:** `https://teeapp.vercel.app` shows "TEE is coming soon". The app is at `https://teeapp.vercel.app/live`.
- **GitHub Pages turned off** on 2026-12-03. The old `github.io` address now returns "not found".
- **QR code** for `https://teeapp.vercel.app`: `teeapp-qr.png` and `teeapp-qr.svg` in the repo root, black on a transparent background. They are not committed.

## Decisions and why

| Decision | Why |
| --- | --- |
| Host on Vercel, not GitHub Pages | The user already uses Vercel and has the paid plan. Every pull request gets a preview link. |
| New Vercel project `tee-app`; leave the older `tee` project alone | `tee` is the separate v1 Next.js site from the `~/TEE` folder and a different GitHub repo. |
| Address is `teeapp.vercel.app` | The user picked it. `tee-app.vercel.app` belongs to someone else, which is why Vercel first assigned `tee-app-chi.vercel.app`. That address still works. |
| Main address shows "Coming soon"; app lives at `/live` | The user doesn't want outsiders to see the early version. |
| `/live` is hidden, not locked | The user asked for a hidden path. Search engines are told not to list it, but anyone with the link can open it, and the repo is public. A Vercel password is a possible later step and may cost extra. |
| QR code points to the main address | It was made before the Coming soon page, and the user hasn't asked to change it. People who scan it see "Coming soon". |
| Pull requests are merged on the user's go-ahead, with no partner review | The user's standing preference. |
| Lead session plans and reviews; Opus subagents write the code | Set by the user on 2026-12-07. See `CLAUDE.md`. |
| "Removing everything" means content only | The user chose this on 2026-12-09. The design, XP, badges and the lesson 1 video stay. |
| Rebuild happens on a `rebuild` branch; `/live` keeps the current version until a rebuilt part is ready | Nothing half-finished shows on the live site. Each pull request gets a Vercel preview link. |
| Prompt Maker stays without live AI | The site rules in `README.md`: no server, no tracking, everything from data files. v2 gets its detail from better questions and wording. |
| Split tests per feature and courses per file before the rebuild | So subagents can work at the same time without touching the same files. |

## Branches and pull requests

| Branch | Where | Status |
| --- | --- | --- |
| `main` | GitHub and local | At `57d0d88`. This is what Vercel publishes. |
| `lesson-videos` | GitHub and local | Pushed on 2026-12-09. Video commit `46722e7` plus the project notes. Going into `main` by pull request. |
| `lesson-1-video` | Local only | At `93ca32a`. The original video commit, made before the `/live` change. It is checked out in another session's temporary worktree. `lesson-videos` replaces it, so don't push it. |
| `vercel-hosting` | GitHub and local | Merged as pull request #3. |
| `ui-v2`, `tee-mvp` | GitHub and local | Merged as pull requests #2 and #1. |

No pull requests are open. #1, #2 and #3 are all merged.

## Commands and gotchas

**Build and test**

- `npm test` runs the content and rules checks.
- `npm run build` puts the Coming soon page at `dist/index.html` (copied from `landing/`) and the app in `dist/live/`.
- Local preview: build first, then start `tee-preview` from `.claude/launch.json` (port 4173). The app is at `http://localhost:4173/live/`.

**How `/live` works**

- `vite.config.ts` uses `base: "./"` and the app uses `HashRouter`, so it runs from any folder. Page links look like `/live/#/learn/...`.
- `vercel.json` redirects `/live` to `/live/` and sends `X-Robots-Tag: noindex, nofollow` for everything under `/live/`.
- The Coming soon page is plain HTML in `landing/index.html` with its own content security policy. It loads no scripts.

**Vercel**

- Project `tee-app` in the team `ernests-projects-41054d9f`, connected to the GitHub repo `ernestniemann-a11y/tee-app`. Merges into `main` publish on their own; pull requests get preview links.
- Right after a deploy, addresses can return "not found" for a few seconds. Check again before assuming something is broken.
- `vercel link` writes `.vercel/` and `.env.local`. Both are ignored by git and by `.vercelignore`. Never commit them.
- `.vercelignore` keeps `video/` out of uploads made with the Vercel command-line tool.

**GitHub**

- `.github/workflows/site.yml` only runs the tests and the build. It no longer publishes anything.
- The repo is public. Anyone can read the code, this file and the `/live` path.

**Videos**

- `video/` holds the source and renders for lesson videos (about 31 MB). It is not committed on purpose. Lesson 1's source is in `video/what-is-ai/`, which has its own README.
- The finished lesson 1 video is 1920x1080, 41.65 seconds, 5.3 MB. Captions are drawn into the picture.
- **Slow uploads:** on 2026-12-07 this computer uploaded at about 78 KB/s and GitHub dropped the 5.3 MB push after about 20 seconds (`HTTP 408`), 4 times. On 2026-12-09 it measured about 105 KB/s and the push worked with `git -c http.postBuffer=524288000 push`. If a video push fails, retry later or on other Wi-Fi. A 720p copy from `avconvert` came out larger (15.3 MB), so shrinking is not a fix. SSH is not set up and `ffmpeg` is not installed.
- To add a video to a lesson, follow the "Videos" part of `README.md`.

**Other untracked files**

- `teeapp-qr.png` and `teeapp-qr.svg` are deliverables for the user. Leave them out of commits unless asked.
