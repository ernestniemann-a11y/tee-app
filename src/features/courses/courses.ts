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

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  /** Leave it out to show "Video coming soon". */
  video?: LessonVideo;
  keyIdeas: { term: string; text: string }[];
  activity: Activity;
}
export interface Course {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

/** Courses in the order they show. Add a new course file here. */
export const courses = [whatIsAi] as unknown as Course[];

export const lessonKey = (course: Course, lesson: Lesson) => `${course.id}/${lesson.id}`;
export const courseLessonKeys = (course: Course) => course.lessons.map((l) => lessonKey(course, l));
export const lessonPath = (course: Course, lesson: Lesson) => `/learn/${course.id}/${lesson.id}`;
export const courseMinutes = (course: Course) => course.lessons.reduce((sum, l) => sum + l.minutes, 0);

export const doneCount = (course: Course, p: Progress) => courseLessonKeys(course).filter((k) => p.lessonsDone.includes(k)).length;

export type LessonStatus = "done" | "current" | "locked";

export function lessonStatus(course: Course, lesson: Lesson, p: Progress): LessonStatus {
  if (p.lessonsDone.includes(lessonKey(course, lesson))) return "done";
  return course.lessons.find((l) => !p.lessonsDone.includes(lessonKey(course, l))) === lesson ? "current" : "locked";
}

/** Where "Continue" goes: the first unfinished lesson, preferring a course already started. */
export function nextLesson(p: Progress, list = courses): { course: Course; lesson: Lesson; number: number } | null {
  const open = list.filter((c) => doneCount(c, p) < c.lessons.length);
  const course = open.find((c) => doneCount(c, p) > 0) ?? open[0];
  const index = course ? course.lessons.findIndex((l) => lessonStatus(course, l, p) === "current") : -1;
  const lesson = course?.lessons[index];
  return course && lesson ? { course, lesson, number: index + 1 } : null;
}
