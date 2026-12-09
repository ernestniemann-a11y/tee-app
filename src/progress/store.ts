import { useSyncExternalStore } from "react";
import { liveLessonKeys } from "../features/courses/courses";
import * as rules from "./progress";
import { emptyProgress, localDay, parseProgress, type Progress, type Reward, type Update } from "./progress";

const KEY = "tee-progress";
const listeners = new Set<() => void>();
/** Progress for removed lessons, or lessons not out yet, is ignored, so it can't count later. */
const LESSONS = liveLessonKeys();

function read(): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY), LESSONS);
  } catch {
    return emptyProgress; // storage blocked: TEE still works, it just forgets on reload
  }
}

let state = read();
save(state); // writes back the cleaned-up copy

function save(p: Progress) {
  try {
    if (localStorage.getItem(KEY) !== null) localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // storage blocked or full
  }
}

function set(next: Progress) {
  if (next === state) return;
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage blocked or full
  }
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  // Keep two open tabs in step.
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY && e.key !== null) return;
    state = read();
    listeners.forEach((l) => l());
  });
}

function apply({ progress, reward }: Update): Reward {
  set(progress);
  return reward;
}

/** What features call. Each returns what the student just earned. */
export const progressActions = {
  finishLesson: (lessonKey: string, courseLessonKeys: string[], score: number) =>
    apply(rules.finishLesson(state, lessonKey, courseLessonKeys, score, localDay())),
  copyPrompt: () => apply(rules.copyPrompt(state, localDay())),
  reset: () => set(emptyProgress),
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useProgress = () => useSyncExternalStore(subscribe, () => state);
