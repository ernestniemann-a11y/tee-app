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

- **Paused by the user on 2026-12-09.** Do not start lesson 3 or anything else until the user says to carry on.
- **Still open with the user:** two small readings of the module list (lessons 4 and 5 in module 1; the name "Understanding AI"). Built as set; easy to change in the module data files.

## Next steps

When the user says to carry on:

1. Lesson 3 ("AI history: how did we get to chatbots?"): the outline was shown to the user on 2026-12-09 and is not approved yet. Key ideas offered: early AI followed written rules (ELIZA, 1966); learning from data took over by the 2010s; large language models predict the next word (ChatGPT, 2022). Lab offered: Next word. Ask again before writing it.
2. Bring `main` into `rebuild` (it now has the Explore page from pull request #5). Expect one clash: `src/features/content.test.ts` is deleted on `rebuild` and edited on `main`. Keep it deleted. Then update the Home page for the new Explore data.
3. Final join-up (plan phase 4): Home page (it is about 20px too tall at 1366x610), full browser check, then pull request from `rebuild` into `main` on the user's go-ahead.

## In progress

- Nothing. Work is paused.

## Done

- **Hosting moved from GitHub Pages to Vercel** (pull request #3, merged into `main` on 2026-12-03, commit `57d0d88`).
- **Coming soon page:** `https://teeapp.vercel.app` shows "TEE is coming soon". The app is at `https://teeapp.vercel.app/live`.
- **GitHub Pages turned off** on 2026-12-03. The old `github.io` address now returns "not found".
- **Lesson 1 video is live** (pull request #4, merged into `main` on 2026-12-09, commit `27446a7`). Checked on the live site: it plays in lesson 1 under `/live`. The same pull request added `CLAUDE.md` and `docs/STATE.md` to `main`.
- **Tests and course data split** (2026-12-09, commit `461d49c` on `rebuild`): one test file per feature, one data file per module in `src/data/courses/`. `src/features/content.test.ts` and `src/data/courses.json` are gone.
- **Module structure** (2026-12-09, commit `6271f2f` on `rebuild`): 3 modules, 10 lessons numbered straight through. Lesson 1 is live and unchanged; lessons 2 to 10 are `"status": "soon"` with an `objective` each. Reviewed: 30 tests pass, build passes, Learn and Home checked at 1366x610 with no console errors.
- **Prompt Maker v2** (2026-12-09, on `rebuild`): built from the mockup the user approved. The student types their exact class and topic, picks one of 10 goals, can add two details, and gets a prompt in five labeled parts (ROLE, CONTEXT, TASK, RULES, CHECK) with a "Why each part helps" toggle and follow-ups. All wording is in `src/data/prompts.json`. Reviewed: 46 tests pass, build passes, fits 1366x610 with no page scroll, no console errors.
- **Lesson 2, "How AI learns", is written** (2026-12-09, on `rebuild`): the user approved the outline. Key ideas: training data, training, bad examples. Lab: Train a sorter (Bloops are round, Zigs are spiky), 8 minutes, no video yet. Reviewed: 46 tests pass, build passes, lesson page checked at 1366x610.
- **Exploration is live** (pull request #5, merged into `main` on 2026-12-09, merge commit `5ee6e9a`): the Exploration chat added 13 real Cambridge, MA listings and a reworked Explore page. Its notes are in `docs/EXPLORE.md` on `main`. The pull request holds only Explore files, so the live `/live` has the new Explore page next to the old lessons and the old Prompt Maker. `rebuild` does not have these changes yet.
- **Lesson 2 video is made** (2026-12-09, on `rebuild`): the user approved the five-line script. One scene per line (empty model and training data, guess, check and adjust, many rounds, bad examples), then a closing card: "A model is only as good as its examples." Same look, pacing and placeholder voice as lesson 1. 1920x1080, 41.6 seconds, 5.9 MB. Checked: it loads and plays in lesson 2 at 1366x610, 46 tests pass, build passes.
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
| Education is 3 modules with 10 lessons numbered straight through | The user's format, given on 2026-12-09. It replaces the five-course idea. Lesson 1 stays unchanged because the user said it already matches. |
| A module is a "course" in the code; module 1 keeps the id `what-is-ai` | Lesson 1's link and saved progress keep working, and the code changes stay small. |
| Lessons 4 and 5 sit in module 1, named "Understanding AI" | The user's list had an unnamed "Module 2" heading above them and no name for module 1. This is the lead's reading and the user can change it. |
| Exploration is built in a separate chat and branch | The user asked for it so both can move at once. |
| Live lessons unlock in order across all modules | One program, numbered 1 to 10. Soon lessons are skipped. |
| A module is complete only when every lesson in it is done, soon ones included | So the "Module Complete" badge can't be earned on a half-written module. |
| Saved progress for lessons that are not live is deleted on load; XP and badges are kept | New lessons 2 and 5 reuse old lesson ids (`how-ai-learns`, `why-ai-gets-things-wrong`), so old progress would wrongly mark them done when they go live. |
| `src/progress/store.ts` imports the live lesson list from `src/features/courses/courses.ts` | Needed for the cleanup above. A small, accepted break from "each feature stands alone". |
| Prompt Maker v2 copies the five parts as plain text without their labels | Reads naturally when pasted into a chat tool. |
| Class matching: the keyword that appears first in the class name wins, but History beats Language | "Latin American History" must get history rules, not "reply in the language". Set with `"beats": ["language"]` on the History family in `src/data/prompts.json`. |
| Prompt Maker differs from the mockup in small ways: wider left column, slightly smaller goal buttons, a dark "!" error instead of dark red, starts empty, Enter copies | Needed to fit 10 goals in two rows at 1366x610; the theme has no dark red. Told to the user on 2026-12-09. |

## Branches and pull requests

| Branch | Where | Status |
| --- | --- | --- |
| `main` | GitHub and local | At `5ee6e9a` on GitHub (the local copy may be behind; run `git fetch`). This is what Vercel publishes. |
| `claude/explore-listings-9fa792` | GitHub and its own worktree | Merged as pull request #5. |
| `lesson-videos` | GitHub and local | Merged as pull request #4. |
| `lesson-1-video` | Local only | At `93ca32a`. The original video commit. It is checked out in another session's temporary worktree. Pull request #4 replaced it, so don't push it. |
| `rebuild` | GitHub and local | Made from `main` on 2026-12-09 for the rebuild in `docs/PLAN.md`. Currently checked out. |
| `vercel-hosting` | GitHub and local | Merged as pull request #3. |
| `ui-v2`, `tee-mvp` | GitHub and local | Merged as pull requests #2 and #1. |

No pull requests are open. #1 to #5 are all merged. `rebuild` is 11 commits ahead of `main` and 4 behind.

## Commands and gotchas

**Build and test**

- `npm test` runs the content and rules checks.
- `npm run build` puts the Coming soon page at `dist/index.html` (copied from `landing/`) and the app in `dist/live/`.
- Local preview: build first, then start `tee-preview` from `.claude/launch.json` (port 4173). The app is at `http://localhost:4173/live/`.

**How `/live` works**

- `vite.config.ts` uses `base: "./"` and the app uses `HashRouter`, so it runs from any folder. Page links look like `/live/#/learn/...`.
- `vercel.json` redirects `/live` to `/live/` and sends `X-Robots-Tag: noindex, nofollow` for everything under `/live/`.
- The Coming soon page is plain HTML in `landing/index.html` with its own content security policy. It loads no scripts.

- Other sessions' worktrees live under `.claude/worktrees/`. `vite.config.ts` tells vitest to skip `.claude/**`.
- **To publish a lesson:** in its module file under `src/data/courses/`, change `"status": "soon"` to `"live"` and add `minutes`, three `keyIdeas` and an `activity`. `README.md` has the details.
- Train a sorter lab: the toy model goes with the label it saw most for each shape, and there are 3 examples per shape, so a student needs 2 wrong labels on one shape to see mistakes. The intro says "a few wrong labels" for that reason.
- A lesson link opens only when the lessons before it are done. To look at a later lesson in a fresh browser, finish the earlier ones first or set `tee-progress` in local storage.
- Port 4173 may be taken by another session's preview; the preview then starts on the next free port.
- Known Prompt Maker edge cases: "Psychology" and "Greek Mythology" do not get their best family (general and Language). Fix by adding keywords in `src/data/prompts.json`.
- Subagent worktrees appear under `.claude/worktrees/agent-*`. The Agent tool cut one from `main`, not from the checked-out branch, so tell a worktree subagent to reset to the wanted branch first. After its commit is cherry-picked, remove the worktree and its branch.
- **Home is about 20px taller than 610px** at 1366 wide (page height 631), on the live site too. It was like this before the rebuild. Fix it in the final join-up.
- The Learn page scrolls (about 1470px tall) now that it lists 10 lessons. That is expected.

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
- Lesson 2's video source is in `video/how-ai-learns/` (its own copy of the tools, with a short README). Differences from lesson 1's folder: `endHold` in `script.json` keeps the closing card up for about 2.5 seconds; the lesson number comes from `script.json`; `playwright-core` is installed in that folder's `node_modules`.
- **Keep video files small.** The first lesson 2 encode was 12.1 MB. `video/how-ai-learns/render.sh` now defaults to `BITRATE=1150000` and `KEYINT=4`, which gave 5.9 MB with no visible loss. `KEYINT` is in seconds between keyframes, not frames. Aim for 6 MB or less per video because of the slow uploads.
- To add a video to a lesson, follow the "Videos" part of `README.md`.

**Other untracked files**

- `teeapp-qr.png` and `teeapp-qr.svg` are deliverables for the user. Leave them out of commits unless asked.
