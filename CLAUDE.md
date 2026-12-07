# TEE: instructions for Claude

Read `docs/STATE.md` before doing anything else (see "Context & memory" below). `README.md` explains what TEE is and the rules the site must keep.

## Orchestration

- **The main session (Fable) is the lead.** It plans, makes architecture decisions, splits work into small self-contained tasks, and reviews results. It does not write code itself.
- **Each task goes to an Opus subagent** (Agent tool, `model: "opus"`) with a clear brief:
  - the goal
  - the files involved
  - what "done" means
  - how to verify it
- **Parallel only when safe.** Run tasks at the same time only when they touch different files. Otherwise run them one at a time.
- **Review every result before assigning the next task.** Read the diff and run `npm test` and `npm run build`. If the work falls short, send it back with specific fixes.
- **Subagents return short summaries, not full logs:** what changed, which files, test results, and open issues. This keeps the lead's context clean.
- **Only ask the user about decisions that genuinely need them.**

## Context & memory

- **Living file:** keep `docs/STATE.md` up to date. It holds:
  - the current goal
  - decisions made and why
  - what's done
  - what's in progress
  - blockers
  - next steps
  - branches and pull requests
  - important commands and gotchas
- **When to update it:** after every finished task, after every decision, and before any compaction.
- **When to read it:** at the start of every session and after a compaction, read `docs/STATE.md` first, before doing anything.
- **The repo is public.** Never put secrets, tokens, or personal details in `docs/STATE.md` or anywhere else in the repo.

### Compact instructions

When compacting this conversation:

- **Keep:** decisions and their reasons, open blockers, branch and pull request status, file paths, and the next steps.
- **Drop:** raw logs and command output.
