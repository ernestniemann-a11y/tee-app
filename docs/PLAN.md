# TEE rebuild plan

Written 2026-12-09. Status: approved by the user on 2026-12-09. The lesson list was replaced the same day with the user's module format (see phase 2).

## What the user asked for

1. Remove all the current content.
2. Rebuild the Prompt Maker so it is detailed, useful, and built around the student's exact class.
3. Plan the whole structure for Education.
4. Fill Exploration with real listings from links and screenshots the user sends.
5. Plan everything fully, then carry on with the lessons.

## What stays and what goes

**Goes** (the user chose "content only"):

- The Prompt Maker wording: 7 subjects, 6 goals and 3 example topics in `src/data/prompts.json`.
- Lessons 2, 3 and 4 in `src/data/courses.json`. Lesson 1 stays (changed by the user on 2026-12-09).
- The 10 made-up listings in `src/data/opportunities.json`.

**Stays:**

- The design, colors, top bar, Home page, XP, levels, badges and streaks.
- Lesson 1 and its video, unchanged.
- The Vercel hosting, the Coming soon page and `/live`.
- The site rules in `README.md`: no logins, no tracking, no outside scripts, no live AI. Everything comes from the data files.

**The live site keeps the current version until a rebuilt part is ready.** All work happens on a `rebuild` branch. Each pull request gets a Vercel preview link, so nothing half-finished shows at `/live`.

## How the work runs

`CLAUDE.md` sets the workflow: the lead plans and reviews, and Opus subagents do each task. Two changes in phase 0 make that safe:

- **One test file per feature.** Today `src/features/content.test.ts` checks everything, so two subagents would collide in it.
- **One data file per course.** Today every lesson is in one `courses.json`.

After phase 0, phases 1, 2 and 3 touch different files and can run at the same time. `src/features/home/HomePage.tsx` reads from all three, so it is changed only in a final joining task.

## Phase 0: clear out and prepare

One task, done first.

- Make the `rebuild` branch.
- Split the tests first, so the Exploration chat and the main chat never edit the same test file.
- Old content is replaced as each part is rebuilt. Lesson 1 is kept.
- One test file next to each feature.
- Split the courses: `src/data/courses/<course-id>.json`, plus a short list that sets the order.
- **Done when:** `npm test` and `npm run build` pass, and every page opens with no errors.

## Phase 1: Prompt Maker v2

### The problem with v1

The student picks 1 of 7 broad subjects, 1 of 6 goals, and types a topic. The result is one or two sentences that say "a high school science class". It does not know the real class, what the student already knows, or what they are stuck on, so the AI's answer is generic.

### What v2 asks

| Step | Input | Example |
| --- | --- | --- |
| 1. Class | Typed, with suggestions as you type | "AP Biology", "Algebra 2", "Spanish 3" |
| 2. Topic | Typed | "cellular respiration, chapter 9" |
| 3. Goal | Pick one | Quiz me, Explain it, Practice problems, Check my understanding, Study plan, Brainstorm, **Get unstuck on a problem**, **Review for a test**, **Feedback on my writing**, **Make flashcards** |
| 4. Details | Optional, change with the goal | What I already know, where I'm stuck, test date, minutes I have, how hard to make it |

### What v2 produces

A full prompt in labeled parts, not one sentence:

- **Role:** who the AI should act as for this class.
- **Context:** the exact class, the topic, what the student knows and where they are stuck.
- **Task:** the goal, with exact numbers and steps.
- **Rules for this kind of class.** The typed class is matched to a subject family by keywords. Examples:
  - Math: show each step, and let me try the next step first.
  - World language: reply in the language at my level, and correct my mistakes.
  - English: give feedback on my writing, never rewrite it.
  - Computer science: give hints and point to the bug, never the finished code.
- **Honesty rule:** in every prompt, the AI helps the student learn and does not do the assignment.
- **Check:** the AI asks one or two questions before it starts.

Around the prompt:

- **"Why this part helps"** notes on each part, so the student learns how to write prompts and not only copy them.
- **Follow-ups:** 2 or 3 ready next messages, such as "Make it harder" or "Explain that a different way".
- **Privacy note:** nothing typed is saved, and a reminder not to type personal details.

### How it is built

- All wording lives in `src/data/prompts.json`: goals, subject families and their keywords, class suggestions, detail questions, follow-ups.
- `buildPrompt` stays a pure function with tests for every goal and subject family.
- The longer prompt must still fit a Chromebook screen (1366x610). The prompt panel scrolls and the Copy button stays in view.

### Order

1. Mockup of the new screen on the design canvas, for the user's approval. The user's standing rule is mockups before building.
2. Data and `buildPrompt` with tests.
3. The page.
4. Review in the browser at Chromebook size.

## Phase 2: Education structure

### Modules and lessons (set by the user on 2026-12-09)

Education is one program split into modules. Lessons are numbered straight through, 1 to 10. This replaces the earlier idea of five separate courses.

| Module | Lesson | Title |
| --- | --- | --- |
| 1. Understanding AI | 1 | What is AI? |
| | 2 | How AI learns |
| | 3 | AI history: how did we get to chatbots? |
| | 4 | What AI does well, and where it struggles |
| | 5 | Why does AI get things wrong? |
| 2. Using AI skillfully | 6 | Prompting properly |
| | 7 | Using AI properly for research |
| | 8 | Using AI properly for school assignments |
| 3. Risks, faults and ethics | 9 | The faults with AI: hallucinations, false sources, and how to fix them yourself |
| | 10 | Bias and fake content |

- **Lesson 1 stays exactly as it is**, with its video. The user said it already matches.
- **Lessons 2 to 10 are new.** They show as "coming soon" until each is written. The old lessons "How chatbots write" and the old versions of 2 and 4 are removed; their labs (Train a sorter, Next word, Fact check) can be reused where they fit.
- **Two readings of the user's list, chosen by the lead and easy to change:**
  - The list had a "Module 2" heading with no name above lessons 4 and 5, and then "Module 2, Using AI Skillfully". Lessons 4 and 5 are placed in module 1.
  - Module 1 had no name. "Understanding AI" is a placeholder.
- **Lessons 5 and 9 overlap.** Lesson 5 explains why AI gets things wrong. Lesson 9 is about catching and fixing it yourself.

### In the code

- A module is what the code calls a course today. One data file per module in `src/data/courses/`.
- Module 1 keeps the id `what-is-ai` and lesson 1 keeps the id `what-is-ai-really`, so its link and saved progress keep working.
- The Learn page shows modules as sections, with "Module 1", "Lesson 1" style labels.

### Lesson format

Every lesson has the same parts, so students always know what to expect:

- A video of about 40 to 60 seconds, in the look and pacing already agreed for videos.
- Three key ideas.
- One hands-on lab.
- XP for the lab and for finishing.

### Data structure

- One file per module in `src/data/courses/`.
- Each lesson gets a `status`: `live` or `soon`. A planned lesson can show as "coming soon" before it is written.
- Each lesson gets one `objective` line: what the student can do after it.
- Lesson and course ids never change once live, because saved progress uses them.
- Saved progress gets a version number, so old progress from the removed lessons is cleared cleanly.

### Lab types

- Keep the 4 that exist: Spot the AI, Train a sorter, Next word, Fact check.
- Add 3 general ones that many lessons can reuse without new code each time: **sort into two groups**, **put in order**, **pick the better one** (for example, the better of two prompts).

### Videos

- Each video is made in `video/<lesson-id>/` with a script file, the same way as lesson 1.
- Finished files go in `public/videos/`.
- Each video is about 5 MB. Uploads from this computer have been failing at that size, so videos are committed apart from text work and pushed when the connection allows.
- Narration audio is added later. Captions are drawn into the video, so it works without sound.

### How one lesson gets made

1. Outline: objective, three key ideas, lab idea.
2. The user checks the outline.
3. A subagent writes the lesson data and the lab content.
4. The lead reviews it in the browser.
5. Video script, then the video.

## Phase 3: Exploration with real listings

**This phase runs in its own chat** (a separate session and branch, started 2026-12-09), so it can go on while the rest is built. That session works only in `src/features/explore/` and `src/data/opportunities.json`, and keeps its notes in `docs/EXPLORE.md`.

### Clear out

Remove the 10 samples. The page shows "Real listings are coming soon" until the first real ones arrive.

### How a listing gets added

1. The user sends a link or a screenshot.
2. The lead reads it and pulls out the facts.
3. **Only facts from the source go in.** Anything the source does not say is left blank or asked about. Nothing is made up.
4. A subagent adds it to `src/data/opportunities.json`, and the tests check it.

### Changes to the listing data

- Add `description`: one or two plain sentences.
- Add `checked`: the date the listing was last confirmed against its source.
- Remove `sample`. Every listing is real.
- Listings whose deadline has passed hide themselves.

## Phase 4: join up and go live

- Update the Home page for the new Prompt Maker, courses and listings.
- Update `README.md` for the new data files.
- Full check in the browser at Chromebook size.
- Merge to `main` on the user's go-ahead.

## Phase 5: lessons

Write lessons 2 to 10 in order, module by module. Lesson 1 stays as it is. Each lesson follows "How one lesson gets made".

## What the user needs to decide

1. Confirm or change the two readings of the module list (lessons 4 and 5 in module 1; the name "Understanding AI").
2. Approve the Prompt Maker mockup when it is drawn.
3. Check each lesson outline before it is written.
4. Send links or screenshots for Exploration in the Exploration chat.
