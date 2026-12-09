import { describe, expect, it } from "vitest";
import { emptyProgress } from "../../progress/progress";
import { reshape } from "./activities/NextWord";
import { courses, courseLessonKeys, lessonStatus, nextLesson } from "./courses";

const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

describe("courses.json", () => {
  const lessons = courses.flatMap((c) => c.lessons);
  it("has unique ids", () => {
    unique(courses.map((c) => c.id));
    for (const c of courses) unique(c.lessons.map((l) => l.id));
  });
  it("gives every lesson 3 key ideas and one playable lab", () => {
    for (const l of lessons) {
      expect(l.minutes).toBeGreaterThan(0);
      expect(l.keyIdeas).toHaveLength(3);
      const a = l.activity;
      expect(a.title && a.intro).toBeTruthy();
      switch (a.type) {
        case "spotTheAi":
          unique(a.items.map((i) => i.name));
          expect(a.items.some((i) => i.ai) && a.items.some((i) => !i.ai)).toBe(true);
          break;
        case "trainSorter":
          expect(a.labels).toHaveLength(2);
          expect(new Set(a.train)).toEqual(new Set(["round", "spiky"]));
          expect(new Set(a.test)).toEqual(new Set(["round", "spiky"]));
          break;
        case "nextWord":
          for (const round of a.rounds) unique(round.map((w) => w.word));
          expect(a.challenge.options[a.challenge.answer]).toBeTruthy();
          break;
        case "factCheck":
          expect(a.claims.some((c) => c.real) && a.claims.some((c) => !c.real)).toBe(true);
          break;
        default:
          throw new Error(`Unknown lab type in ${l.id}`);
      }
    }
  });
  const publicVideos = Object.keys(import.meta.glob("../../../public/videos/*", { query: "?url" }));
  it("points every lesson video at real files", () => {
    for (const l of lessons) {
      if (!l.video) continue;
      for (const file of [l.video.src, l.video.poster]) {
        expect(file).toMatch(/^\.\/videos\/[\w-]+\.(mp4|jpg)$/);
        expect(publicVideos).toContain(`../../../public/${file.slice(2)}`);
      }
      expect(l.video.transcript.length).toBeGreaterThan(0);
    }
  });
  it("unlocks lessons in order", () => {
    const course = courses[0]!;
    const status = (p = emptyProgress) => course.lessons.map((l) => lessonStatus(course, l, p));
    expect(status()).toEqual(["current", "locked", "locked", "locked"]);
    const keys = courseLessonKeys(course);
    expect(status({ ...emptyProgress, lessonsDone: keys.slice(0, 2) })).toEqual(["done", "done", "current", "locked"]);
    expect(nextLesson({ ...emptyProgress, lessonsDone: keys.slice(0, 1) })).toMatchObject({ lesson: course.lessons[1], number: 2 });
    expect(nextLesson({ ...emptyProgress, lessonsDone: keys })).toBeNull();
  });
});

describe("next-word lab", () => {
  const words = [
    { word: "a", p: 40 },
    { word: "b", p: 10 },
  ];
  const chance = (t: "Low" | "Medium" | "High") => reshape(words, t)[0]!.chance;
  it("keeps chances adding up to 100% and makes the top word likelier at low randomness", () => {
    for (const t of ["Low", "Medium", "High"] as const) expect(reshape(words, t).reduce((s, w) => s + w.chance, 0)).toBeCloseTo(1);
    expect(chance("Low")).toBeGreaterThan(chance("Medium"));
    expect(chance("Medium")).toBeGreaterThan(chance("High"));
  });
});
