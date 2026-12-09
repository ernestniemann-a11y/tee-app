import { describe, expect, it } from "vitest";
import { emptyProgress } from "../progress/progress";
import { reshape } from "./courses/activities/NextWord";
import { courses, courseLessonKeys, lessonStatus, nextLesson } from "./courses/courses";
import { byDeadline, deadlineLabel, findOpportunities, opportunities, TYPES } from "./explore/opportunities";
import { buildPrompt, examples, goals, subjects } from "./prompt-maker/buildPrompt";
import { tools } from "./tools/tools";

const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

describe("prompts.json", () => {
  it("makes the example prompt from the PRD", () => {
    const p = buildPrompt(subjects.find((s) => s.id === "science")!, goals.find((g) => g.id === "quiz")!, "  photosynthesis ");
    expect(p.before + p.topic + p.after).toBe(
      "Act as my study coach. Ask me 5 questions about photosynthesis for a high school science class, one at a time. Wait for my answer before the next question. If I'm wrong, give me a hint before telling me the answer. Don't write any of my homework for me.",
    );
  });
  it("fills every blank and gives every goal 3 points", () => {
    unique(subjects.map((s) => s.id));
    unique(goals.map((g) => g.id));
    expect(examples.length).toBeGreaterThan(0);
    for (const g of goals) expect(g.points).toHaveLength(3);
    for (const s of subjects)
      for (const g of goals) {
        expect(g.template.split("{topic}")).toHaveLength(2);
        const p = buildPrompt(s, g, "x");
        expect(p.before + p.after).not.toMatch(/[{}]/);
      }
  });
  it("leaves odd topics exactly as typed", () => {
    expect(buildPrompt(subjects[0]!, goals[0]!, "{class} $& <b>").topic).toBe("{class} $& <b>");
  });
});

describe("tools.json", () => {
  it("has unique tools, and every live one opens somewhere", () => {
    unique(tools.map((t) => t.id));
    for (const t of tools) if (t.status === "live") expect(t.path).toMatch(/^\/tools\//);
  });
});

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
  const publicVideos = Object.keys(import.meta.glob("../../public/videos/*", { query: "?url" }));
  it("points every lesson video at real files", () => {
    for (const l of lessons) {
      if (!l.video) continue;
      for (const file of [l.video.src, l.video.poster]) {
        expect(file).toMatch(/^\.\/videos\/[\w-]+\.(mp4|jpg)$/);
        expect(publicVideos).toContain(`../../public/${file.slice(2)}`);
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

describe("opportunities.json", () => {
  it("has 8 to 12 complete listings, samples marked", () => {
    unique(opportunities.map((o) => o.id));
    expect(opportunities.length).toBeGreaterThanOrEqual(8);
    expect(opportunities.length).toBeLessThanOrEqual(12);
    for (const o of opportunities) {
      expect(TYPES).toContain(o.type);
      expect(o.url).toMatch(/^https:\/\//);
      if (o.url.includes("example.org")) expect(o.sample).toBe(true);
      if (o.deadline) expect(Number.isNaN(Date.parse(o.deadline))).toBe(false);
    }
  });
  it("filters by type and by every word typed, and sorts by deadline", () => {
    expect(findOpportunities(opportunities, "All", "")).toHaveLength(opportunities.length);
    expect(findOpportunities(opportunities, "Career", "").every((o) => o.type === "Career")).toBe(true);
    expect(findOpportunities(opportunities, "All", " HOSPITAL  volunteer").map((o) => o.id)).toEqual(["hospital-youth-volunteer"]);
    const sorted = [...opportunities].sort(byDeadline).map((o) => o.deadline);
    expect(sorted.indexOf(null)).toBe(sorted.length - sorted.filter((d) => d === null).length);
  });
  it("shows the same deadline in every time zone", () => {
    expect(deadlineLabel("2027-03-15")).toBe("Mar 15");
    expect(deadlineLabel(null)).toBe("Rolling");
  });
});
