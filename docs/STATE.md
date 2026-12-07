# TEE: current state

Last updated: 2026-12-07

## Current goal

Get the lesson 1 video onto the site at `/live`. It's fine that the final narration audio isn't done yet.

## Blocker

**The `lesson-videos` branch can't be pushed from this connection.**

- Upload speed measured at about 78 KB/s. The 5.3 MB video needs over a minute, and GitHub drops the push after about 20 seconds (`HTTP 408`).
- 4 push attempts failed: plain push, `http.postBuffer` at 150 MB, HTTP/1.1 with `http.postBuffer` at 500 MB, and one more retry.
- Shrinking the video didn't help. A 720p copy made with `avconvert --preset Preset1280x720` came out larger (15.3 MB against 5.3 MB). It would need to be under about 1.5 MB to fit in 20 seconds.
- SSH is not an option yet: there is no `~/.ssh` folder, and the `gh` login lacks the `admin:public_key` scope. `ffmpeg` is not installed.
- **Waiting for:** faster Wi-Fi (home or school).

## Next steps

Once on a faster connection:

1. `git push -u origin lesson-videos`
2. Open a pull request into `main` titled "Add the What is AI video to lesson 1".
3. Wait for the checks (`check` and `Vercel`) to pass.
4. Merge it when the user says so. Vercel then publishes `main` on its own.
5. Check that the video plays at `https://teeapp.vercel.app/live/#/learn/what-is-ai/what-is-ai-really`.

## In progress

- **`lesson-videos` branch** (made from `main`, local only; the video commit is `46722e7`, with one more commit for the project notes):
  - Lesson 1 ("What is AI, really?") gets its 41-second video, a poster and a transcript: `public/videos/what-is-ai.mp4`, `public/videos/what-is-ai.jpg`, and a `video` entry in `src/data/courses.json`.
  - The Watch step moves to Lab when the video ends. Key ideas and the Spot the AI lab were reworded to match the video.
  - Checked locally: `npm test` passes (24 tests), `npm run build` passes, and the video loads and plays under `/live` on a local build.
  - This is the only lesson video that exists so far. Lessons 2 to 4 still show "Video coming soon".
- **`CLAUDE.md` and `docs/STATE.md`** were written on 2026-12-07 and committed on `lesson-videos` at the user's go-ahead. They reach GitHub and `main` together with the video.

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

## Branches and pull requests

| Branch | Where | Status |
| --- | --- | --- |
| `main` | GitHub and local | At `57d0d88`. This is what Vercel publishes. |
| `lesson-videos` | Local only | Video commit `46722e7` plus the project notes commit. Blocked on the push. Currently checked out. |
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
- To add a video to a lesson, follow the "Videos" part of `README.md`.

**Other untracked files**

- `teeapp-qr.png` and `teeapp-qr.svg` are deliverables for the user. Leave them out of commits unless asked.
