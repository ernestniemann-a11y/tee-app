import { describe, expect, it } from "vitest";
import { copyPrompt, currentStreak, emptyProgress, finishLesson, localDay, parseProgress, type Progress } from "./progress";
import { labXp, levelOf, xpIntoLevel } from "./rules";

const keys = ["c/1", "c/2"];
const lesson = (p: Progress, key: string, day: string, score = 1) => finishLesson(p, key, keys, score, day);

describe("XP", () => {
  it("pays 50 for finishing plus up to 30 for the lab", () => {
    expect(lesson(emptyProgress, "c/1", "2026-11-30", 1).reward.xp).toBe(80);
    expect(lesson(emptyProgress, "c/1", "2026-11-30", 0.5).reward.xp).toBe(65);
    expect(lesson(emptyProgress, "c/1", "2026-11-30", 0).reward.xp).toBe(50);
    expect([labXp(-1), labXp(0.75), labXp(2)]).toEqual([0, 23, 30]);
  });
  it("on replay pays only for beating your best lab score", () => {
    const first = lesson(emptyProgress, "c/1", "2026-11-30", 0.5).progress;
    expect(lesson(first, "c/1", "2026-11-30", 0.25).reward.xp).toBe(0);
    const better = lesson(first, "c/1", "2026-11-30", 1);
    expect(better.reward.xp).toBe(15);
    expect(better.progress.scores["c/1"]).toBe(1);
    expect(lesson(better.progress, "c/1", "2026-11-30", 1).reward.xp).toBe(0);
  });
  it("gives 5 per copied prompt", () => {
    expect(copyPrompt(emptyProgress, "2026-11-30").reward.xp).toBe(5);
  });
  it("moves up a level every 200 XP", () => {
    expect([levelOf(0), levelOf(199), levelOf(200), levelOf(460)]).toEqual([1, 1, 2, 3]);
    expect(xpIntoLevel(460)).toBe(60);
    const up = copyPrompt({ ...emptyProgress, xp: 195 }, "2026-11-30");
    expect(up.reward.levelUp).toBe(2);
    expect(copyPrompt(up.progress, "2026-11-30").reward.levelUp).toBeNull();
  });
});

describe("streak", () => {
  it("grows once a day and restarts after a missed day", () => {
    let p = copyPrompt(emptyProgress, "2026-11-25").progress;
    p = copyPrompt(p, "2026-11-25").progress;
    expect(p.streak).toBe(1);
    p = lesson(p, "c/1", "2026-11-26").progress;
    expect(p.streak).toBe(2);
    expect(currentStreak(p, "2026-11-27")).toBe(2);
    expect(currentStreak(p, "2026-11-28")).toBe(0);
    expect(copyPrompt(p, "2026-11-28").progress.streak).toBe(1);
  });
  it("crosses months, years and clock changes", () => {
    expect(copyPrompt({ ...emptyProgress, streak: 4, lastDay: "2026-12-31" }, "2027-01-01").progress.streak).toBe(5);
    expect(copyPrompt({ ...emptyProgress, streak: 4, lastDay: "2026-11-25" }, "2026-11-20").progress.streak).toBe(4);
  });
  it("uses the student's local day", () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("badges", () => {
  it("gives each badge once, at the right moment", () => {
    const one = lesson(emptyProgress, "c/1", "2026-11-30");
    expect(one.reward.badges).toEqual(["first-lesson"]);
    const two = lesson(one.progress, "c/2", "2026-11-30");
    expect(two.reward.badges).toEqual(["course-complete"]);
    expect(lesson(two.progress, "c/2", "2026-11-30").reward.badges).toEqual([]);
  });
  it("gives 3-Day Streak on day 3 and Prompt Pro on prompt 10", () => {
    let p = copyPrompt(emptyProgress, "2026-11-25").progress;
    p = copyPrompt(p, "2026-11-26").progress;
    expect(copyPrompt(p, "2026-11-27").reward.badges).toEqual(["streak-3"]);
    let q = emptyProgress;
    for (let i = 0; i < 9; i++) q = copyPrompt(q, "2026-11-25").progress;
    expect(copyPrompt(q, "2026-11-25").reward.badges).toEqual(["prompt-pro"]);
  });
});

describe("saved progress", () => {
  it("survives a round trip", () => {
    const p = lesson(emptyProgress, "c/1", "2026-11-30", 0.75).progress;
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });
  it("still loads saves from the first version of TEE", () => {
    const v1 = '{"xp":460,"lessonsDone":["what-is-ai/what-is-ai-really"],"stepsDone":["what-is-ai/what-is-ai-really/playlist"],"promptsCopied":3,"badges":["first-lesson"],"streak":2,"lastDay":"2026-11-29"}';
    expect(parseProgress(v1)).toEqual({ xp: 460, lessonsDone: ["what-is-ai/what-is-ai-really"], scores: {}, promptsCopied: 3, badges: ["first-lesson"], streak: 2, lastDay: "2026-11-29" });
  });
  it("drops lessons that no longer exist but keeps XP and badges", () => {
    const old = '{"xp":240,"lessonsDone":["c/1","c/gone"],"scores":{"c/1":1,"c/gone":0.5},"badges":["first-lesson","course-complete"]}';
    expect(parseProgress(old, ["c/1", "c/2"])).toMatchObject({ xp: 240, lessonsDone: ["c/1"], scores: { "c/1": 1 }, badges: ["first-lesson", "course-complete"] });
  });
  it("ignores damaged data", () => {
    for (const bad of [null, "", "{", "null", "5", "[]", '"x"']) expect(parseProgress(bad)).toEqual(emptyProgress);
    expect(parseProgress('{"xp":-5,"badges":["fake","prompt-pro"],"lessonsDone":[1,"c/1","c/1"],"scores":{"c/1":0.5,"c/2":9,"c/3":"x"},"streak":9,"lastDay":"soon"}')).toEqual({
      ...emptyProgress,
      badges: ["prompt-pro"],
      lessonsDone: ["c/1"],
      scores: { "c/1": 0.5 },
    });
  });
});
