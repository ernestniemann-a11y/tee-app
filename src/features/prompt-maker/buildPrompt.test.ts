import { describe, expect, it } from "vitest";
import { buildPrompt, examples, goals, subjects } from "./buildPrompt";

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
