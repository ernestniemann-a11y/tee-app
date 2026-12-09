# TEE

TEE (Technology Education Exploration) is a website that gets high schoolers to spend time learning AI.

- **T, Technology:** Tools, starting with Prompt Maker. The student types their exact class and topic, picks one of 10 goals, can add two optional details, and gets a study prompt in five labeled parts.
- **E, Education:** AI lessons. Each one is a video, three key ideas, and one hands-on lab, with XP, levels, badges and streaks.
- **E, Exploration:** jobs, volunteering and internships.

It's built for school computers. There are no logins, no tracking and no server. Progress is saved only in the browser.

**Live site:** https://teeapp.vercel.app shows a "Coming soon" page (from `landing/index.html`). The app itself is at `/live`, which search engines are told not to list. This keeps the early version out of sight, but it isn't a password, so anyone with the link can open it.

It's hosted on Vercel. Anything merged into `main` goes live on its own, and every pull request gets its own preview link (Vercel posts it on the pull request).

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the link it prints. Other commands: `npm test` checks the rules and content, and `npm run build` makes the final site in `dist/` (the Coming soon page at the top, the app in `dist/live/`).

## Change the content

You don't need to touch code for these:

| To change | Edit |
| --- | --- |
| Prompt Maker goals, subject families, keywords and wording | `src/data/prompts.json` |
| The Tools page | `src/data/tools.json` |
| Modules, lessons, key ideas and labs | `src/data/courses/` (one file per module) |
| Opportunities | `src/data/opportunities.json` |

Run `npm test` after editing. It catches mistakes like a missing answer.

**Prompt Maker.** Everything it says is in `src/data/prompts.json`: the 10 goals, the subject families with their keywords, and all the wording. A class gets a family's rules when one of its keywords is in the class name, and a keyword ending in `*` matches the start of a word (`bio*` matches Biology). To add a subject, add a keyword to a family or add a new family.

**Lessons.** The lessons are split into 3 modules, one file each in `src/data/courses/` (the code calls a module a "course"). The order of the modules is set in `src/features/courses/courses.ts`. Lessons are numbered 1 to 10 straight through all modules. Don't change a module or lesson `id`, because saved progress uses it.

Every lesson has a `title`, an `objective` (one sentence: what the student can do after it) and a `status`:

- `"soon"`: not written yet. It shows "Coming soon" and can't be opened. It has only `id`, `title`, `objective` and `status`.
- `"live"`: ready. It also needs `minutes`, three `keyIdeas`, and one `activity` (the lab). Lab types are `spotTheAi`, `trainSorter`, `nextWord` and `factCheck`. Look at lesson 1 for the fields. Answers count from 0.

To publish a lesson, fill in those fields and change its `status` to `"live"`.

**Videos.** Until a lesson has a video, it shows "Video coming soon". To add one, put the MP4 and a poster image in `public/videos/` and add this to that lesson in its module file in `src/data/courses/`:
`"video": { "src": "./videos/name.mp4", "poster": "./videos/name.jpg", "transcript": ["What the narrator says, one line each."] }`.
Captions are drawn into the video, and the transcript shows under it. Lesson 1's video is made in `video/what-is-ai/` and lesson 2's in `video/how-ai-learns/` (see their READMEs).

**Opportunities.** All the listings are made-up samples. When you add a real one, use its real link and set `"sample": false`. Use `"deadline": null` for rolling.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/features/` | One folder per feature, so each can be changed or swapped alone |
| `src/progress/` | XP, levels, badges, streaks and saving. Point values are in `rules.ts` |
| `src/components/` | Shared pieces like the nav and buttons |
| `src/index.css` | Colors and font |

## Rules to keep

- No names, emails, logins, tracking or outside scripts. The build blocks outside files on purpose (see `vite.config.ts`).
- No live AI. Everything comes from the data files.
- One main action per screen, few words, details behind "Learn more".

## Work together

1. Get the latest: `git checkout main`, then `git pull`
2. Start a branch: `git checkout -b my-change`
3. Save your work: `git add .`, then `git commit -m "What I changed"`
4. Share it: `git push -u origin my-change`
5. Open a pull request on GitHub so the other person can look before it goes into `main`.
