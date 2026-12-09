import { describe, expect, it } from "vitest";
import data from "../../data/prompts.json";
import { buildPrompt, classSuggestions, families, general, goals, matchFamily } from "./buildPrompt";

const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);
const goal = (id: string) => goals.find((g) => g.id === id)!;

describe("prompts.json", () => {
  it("has unique ids", () => {
    unique(goals.map((g) => g.id));
    unique([...families, general].map((f) => f.id));
    unique(data.parts.map((p) => p.id));
  });
  it("gives every goal a task with one topic blank, two detail labels and two follow-ups", () => {
    expect(goals).toHaveLength(10);
    for (const g of goals) {
      expect(g.task.split("{topic}")).toHaveLength(2);
      expect(g.details).toHaveLength(2);
      expect(g.followUps).toHaveLength(2);
      for (const text of [g.label, ...g.details, ...g.followUps]) expect(text.trim()).not.toBe("");
    }
  });
  it("gives every part a label and a why note", () => {
    expect(data.parts.map((p) => p.label)).toEqual(["ROLE", "CONTEXT", "TASK", "RULES", "CHECK"]);
    for (const p of data.parts) expect(p.why.trim()).not.toBe("");
  });
  it("has class suggestions", () => {
    expect(classSuggestions.length).toBeGreaterThan(10);
    unique(classSuggestions);
  });
});

describe("buildPrompt", () => {
  it("builds every goal with every family and leaves no blanks", () => {
    const classes = [...families.map((f) => f.keywords[0]!.replace("*", "")), "Art"];
    for (const cls of classes)
      for (const g of goals) {
        const p = buildPrompt({ className: cls, topic: "cells", goal: g, details: ["a", "b"] });
        expect(p.parts).toHaveLength(5);
        expect(p.text).not.toMatch(/[{}]/);
        for (const part of p.parts) expect(part.text.trim()).not.toBe("");
      }
    for (const f of families) expect(matchFamily(f.keywords[0]!.replace("*", ""))).toBe(f);
  });
  it("copies the parts joined by blank lines, without labels", () => {
    const p = buildPrompt({ className: "AP Biology", topic: "cellular respiration", goal: goal("quiz"), details: ["glycolysis", "the electron transport chain"] });
    expect(p.text).toBe(p.parts.map((x) => x.text).join("\n\n"));
    expect(p.text).not.toMatch(/ROLE|CONTEXT|TASK|RULES|CHECK/);
    expect(p.parts[0]!.text).toBe("Act as a patient tutor for AP Biology.");
    expect(p.parts[1]!.text).toBe(
      "I am a high school student in AP Biology. Right now I am working on cellular respiration. What I already know: glycolysis. Where I get confused: the electron transport chain.",
    );
    expect(p.parts[3]!.text).toBe(`${families.find((f) => f.id === "science")!.rule} ${data.honesty}`);
  });
  it("keeps typed text exactly, only tidying spaces", () => {
    const odd = "{topic} $& $1 <b>{class}</b>";
    const p = buildPrompt({ className: `  ${odd} `, topic: odd, goal: goal("explain"), details: [odd, "  two   spaces  "] });
    expect(p.parts[0]!.text).toBe(`Act as a patient tutor for ${odd}.`);
    expect(p.parts[1]!.text).toContain(`working on ${odd}.`);
    expect(p.parts[1]!.text).toContain(`: ${odd}.`);
    expect(p.parts[1]!.text).toContain(": two spaces.");
    expect(p.parts[2]!.text).toContain(`Explain ${odd} step by step`);
  });
  it("adds nothing for empty details", () => {
    const base = buildPrompt({ className: "Algebra 2", topic: "logs", goal: goal("plan") });
    expect(buildPrompt({ className: "Algebra 2", topic: "logs", goal: goal("plan"), details: ["", "   "] }).text).toBe(base.text);
    expect(base.parts[1]!.text).toBe("I am a high school student in Algebra 2. Right now I am working on logs.");
  });
  it("doesn't double a period the student typed", () => {
    const p = buildPrompt({ className: "Algebra 2", topic: "logs", goal: goal("plan"), details: ["Friday.", "Is 20 enough?"] });
    expect(p.parts[1]!.text).toContain("When my test is: Friday. Minutes I have each day: Is 20 enough?");
  });
  it("uses placeholders and general rules before anything is typed", () => {
    const p = buildPrompt({ className: " ", topic: "", goal: goals[0]! });
    expect(p.family).toBe(general);
    expect(p.parts[0]!.text).toContain(data.placeholders.class);
    expect(p.parts[2]!.text).toContain(data.placeholders.topic);
  });
});

describe("matchFamily", () => {
  const cases: Record<string, string[]> = {
    science: ["AP Biology", "Chemistry", "Environmental Science", "Physical Science", "Earth Science"],
    math: ["Algebra 2", "AP Calculus BC", "Statistics", "Precalculus", "Pre-Calculus", "Geometry"],
    language: ["Spanish 3", "French", "Latin", "AP Spanish Language and Culture"],
    history: ["AP US History", "Government", "Economics", "Political Science", "Social Studies"],
    coding: ["AP Computer Science A", "Intro to Programming", "AP Computer Science Principles"],
    english: ["English 10", "AP Literature", "Language Arts", "AP English Language and Composition"],
    general: ["Art", "Physical Education", "Politics club", "Health", "Music"],
  };
  for (const [id, classes] of Object.entries(cases))
    it(`matches ${id}`, () => {
      for (const cls of classes) expect([cls, matchFamily(cls).id]).toEqual([cls, id]);
    });
  it("lets history win over a place or language in the name", () => {
    for (const cls of ["Latin American History", "Chinese History", "Russian History", "AP European History"])
      expect([cls, matchFamily(cls).id]).toEqual([cls, "history"]);
  });
  it("still matches language classes", () => {
    for (const cls of ["Spanish 3", "AP Spanish Literature", "AP Spanish Language and Culture", "Latin", "French"])
      expect([cls, matchFamily(cls).id]).toEqual([cls, "language"]);
  });
});
