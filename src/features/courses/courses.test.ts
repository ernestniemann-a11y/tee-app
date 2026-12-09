import { describe, expect, it } from "vitest";
import { emptyProgress, finishLesson } from "../../progress/progress";
import { reshape } from "./activities/NextWord";
import { courses, courseLessonKeys, isLive, lessonKey, lessonNumber, lessonStatus, liveLessonKeys, nextLesson, totalLessons, type Course, type Lesson } from "./courses";

const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

describe("modules and lessons in src/data/courses/", () => {
  const lessons = courses.flatMap((c) => c.lessons);
  const live = lessons.filter(isLive);
  it("has unique module ids, and lesson ids unique across all modules", () => {
    unique(courses.map((c) => c.id));
    unique(lessons.map((l) => l.id));
  });
  it("has 3 modules and exactly 10 lessons, numbered in order", () => {
    expect(courses.map((c) => c.id)).toEqual(["what-is-ai", "using-ai-skillfully", "risks-faults-ethics"]);
    expect(courses.map((c) => c.lessons.length)).toEqual([5, 3, 2]);
    expect(totalLessons()).toBe(10);
    expect(courses.flatMap((c) => c.lessons.map((l) => lessonNumber(c, l)))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(lessons[0]!.id).toBe("what-is-ai-really");
  });
  it("gives every module a title and summary, and every lesson a title, objective and status", () => {
    for (const c of courses) expect(c.title && c.summary).toBeTruthy();
    for (const l of lessons) {
      expect(l.title && l.objective).toBeTruthy();
      expect(["live", "soon"]).toContain(l.status);
    }
  });
  it("keeps coming-soon lessons to a title and objective only", () => {
    for (const l of lessons.filter((l) => !isLive(l))) expect(Object.keys(l).sort()).toEqual(["id", "objective", "status", "title"]);
  });
  it("gives every live lesson 3 key ideas and one playable lab", () => {
    expect(live.length).toBeGreaterThan(0);
    for (const l of live) {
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
    for (const l of live) {
      if (!l.video) continue;
      for (const file of [l.video.src, l.video.poster]) {
        expect(file).toMatch(/^\.\/videos\/[\w-]+\.(mp4|jpg)$/);
        expect(publicVideos).toContain(`../../../public/${file.slice(2)}`);
      }
      expect(l.video.transcript.length).toBeGreaterThan(0);
    }
  });
});

describe("lesson order with coming-soon lessons", () => {
  const [template] = courses[0]!.lessons.filter(isLive);
  const liveLesson = (id: string): Lesson => ({ ...template!, id });
  const soon = (id: string): Lesson => ({ id, title: id, objective: "x", status: "soon" });
  const a: Course = { id: "a", title: "A", summary: "", lessons: [liveLesson("a1"), soon("a2"), liveLesson("a3")] };
  const b: Course = { id: "b", title: "B", summary: "", lessons: [soon("b1"), liveLesson("b2")] };
  const list = [a, b];
  const done = (...keys: string[]) => ({ ...emptyProgress, lessonsDone: keys });
  const status = (p = emptyProgress) => list.flatMap((c) => c.lessons.map((l) => lessonStatus(c, l, p, list)));

  it("unlocks live lessons in order across modules and skips soon ones", () => {
    expect(status()).toEqual(["current", "soon", "locked", "soon", "locked"]);
    expect(status(done("a/a1"))).toEqual(["done", "soon", "current", "soon", "locked"]);
    expect(status(done("a/a1", "a/a3"))).toEqual(["done", "soon", "done", "soon", "current"]);
  });
  it("numbers lessons straight through and sends Continue to the next live one", () => {
    expect(nextLesson(emptyProgress, list)).toMatchObject({ course: a, lesson: { id: "a1" }, number: 1 });
    expect(nextLesson(done("a/a1"), list)).toMatchObject({ course: a, lesson: { id: "a3" }, number: 3 });
    expect(nextLesson(done("a/a1", "a/a3"), list)).toMatchObject({ course: b, lesson: { id: "b2" }, number: 5 });
  });
  it("returns nothing once every live lesson is done, even with soon ones left", () => {
    expect(nextLesson(done("a/a1", "a/a3", "b/b2"), list)).toBeNull();
  });
  it("ignores saved keys for soon or removed lessons", () => {
    expect(status(done("a/a2", "x/old"))).toEqual(["current", "soon", "locked", "soon", "locked"]);
    expect(liveLessonKeys(list)).toEqual(["a/a1", "a/a3", "b/b2"]);
  });
  it("doesn't call a module complete while it has soon lessons", () => {
    const p = done("a/a1", "a/a3");
    expect(courseLessonKeys(a).every((k) => p.lessonsDone.includes(k))).toBe(false);
    expect(finishLesson(done("a/a1"), "a/a3", courseLessonKeys(a), 1, "2026-12-09").reward.badges).not.toContain("course-complete");
  });
  it("has lessons 1 and 2 live in the real program for now", () => {
    const key = (i: number) => lessonKey(courses[0]!, courses[0]!.lessons[i]!);
    expect(nextLesson(emptyProgress)).toMatchObject({ lesson: { id: "what-is-ai-really" }, number: 1 });
    expect(nextLesson(done(key(0)))).toMatchObject({ lesson: { id: "how-ai-learns" }, number: 2 });
    expect(nextLesson(done(key(0), key(1)))).toBeNull();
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
