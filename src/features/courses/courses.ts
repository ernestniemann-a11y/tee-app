import risksFaultsEthics from "../../data/courses/risks-faults-ethics.json";
import usingAiSkillfully from "../../data/courses/using-ai-skillfully.json";
import whatIsAi from "../../data/courses/what-is-ai.json";
import type { Progress } from "../../progress/progress";

export interface SpotTheAiActivity {
  type: "spotTheAi";
  title: string;
  intro: string;
  items: { name: string; icon: string; ai: boolean; why: string }[];
}
export interface TrainSorterActivity {
  type: "trainSorter";
  title: string;
  intro: string;
  /** Names for round creatures, then spiky ones. */
  labels: [string, string];
  train: Shape[];
  test: Shape[];
}
export type Shape = "round" | "spiky";
export interface NextWordActivity {
  type: "nextWord";
  title: string;
  intro: string;
  start: string;
  /** Each round lists likely next words. `p` is a percent. */
  rounds: { word: string; p: number }[][];
  challenge: { question: string; options: string[]; answer: number; explain: string };
}
export interface FactCheckActivity {
  type: "factCheck";
  title: string;
  intro: string;
  question: string;
  claims: { text: string; real: boolean; why: string }[];
}
export type Activity = SpotTheAiActivity | TrainSorterActivity | NextWordActivity | FactCheckActivity;

export interface LessonVideo {
  /** Files in /public, like "./videos/how-ai-learns.mp4" and "./videos/how-ai-learns.jpg". */
  src: string;
  poster: string;
  /** What the narrator says, one line each. Captions are drawn into the video itself. */
  transcript: string[];
}

interface LessonBase {
  id: string;
  title: string;
  /** What the student can do after the lesson, in one sentence. */
  objective: string;
}
/** A lesson students can open. */
export interface LiveLesson extends LessonBase {
  status: "live";
  minutes: number;
  /** Leave it out to show "Video coming soon". */
  video?: LessonVideo;
  keyIdeas: { term: string; text: string }[];
  activity: Activity;
}
/** A lesson that is planned but not written yet. It shows as "Coming soon". */
export interface SoonLesson extends LessonBase {
  status: "soon";
}
export type Lesson = LiveLesson | SoonLesson;

/** Students see a course as a "Module". */
export interface Course {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

/** Modules in the order they show. Add a new module file here. */
export const courses = [whatIsAi, usingAiSkillfully, risksFaultsEthics] as unknown as Course[];

export const isLive = (lesson: Lesson): lesson is LiveLesson => lesson.status === "live";

export const lessonKey = (course: Course, lesson: Lesson) => `${course.id}/${lesson.id}`;
/** Every lesson in the module, soon ones too, so a module isn't complete while lessons are still coming. */
export const courseLessonKeys = (course: Course) => course.lessons.map((l) => lessonKey(course, l));
/** Keys of every lesson that can be opened. Saved progress for anything else is ignored. */
export const liveLessonKeys = (list = courses) => list.flatMap((c) => c.lessons.filter(isLive).map((l) => lessonKey(c, l)));
export const lessonPath = (course: Course, lesson: Lesson) => `/learn/${course.id}/${lesson.id}`;
export const courseMinutes = (course: Course) => course.lessons.filter(isLive).reduce((sum, l) => sum + l.minutes, 0);

/** 1 for the first module. */
export const moduleNumber = (course: Course, list = courses) => list.indexOf(course) + 1;
/** Lessons are numbered straight through all modules, starting at 1. */
export const lessonNumber = (course: Course, lesson: Lesson, list = courses) => {
  let n = 0;
  for (const c of list) {
    if (c === course) return n + c.lessons.indexOf(lesson) + 1;
    n += c.lessons.length;
  }
  return 0;
};
export const totalLessons = (list = courses) => list.reduce((sum, c) => sum + c.lessons.length, 0);
export const soonCount = (list = courses) => list.reduce((sum, c) => sum + c.lessons.filter((l) => !isLive(l)).length, 0);

const isDone = (course: Course, lesson: Lesson, p: Progress) => isLive(lesson) && p.lessonsDone.includes(lessonKey(course, lesson));
export const doneCount = (course: Course, p: Progress) => course.lessons.filter((l) => isDone(course, l, p)).length;

export type LessonStatus = "done" | "current" | "locked" | "soon";

/** Where "Continue" goes: the first live lesson not done yet, across all modules. Null when every live lesson is done. */
export function nextLesson(p: Progress, list = courses): { course: Course; lesson: LiveLesson; number: number } | null {
  for (const course of list)
    for (const lesson of course.lessons)
      if (isLive(lesson) && !isDone(course, lesson, p)) return { course, lesson, number: lessonNumber(course, lesson, list) };
  return null;
}

/** Live lessons open one at a time, in order. Soon lessons are skipped. */
export function lessonStatus(course: Course, lesson: Lesson, p: Progress, list = courses): LessonStatus {
  if (!isLive(lesson)) return "soon";
  if (isDone(course, lesson, p)) return "done";
  return nextLesson(p, list)?.lesson === lesson ? "current" : "locked";
}
