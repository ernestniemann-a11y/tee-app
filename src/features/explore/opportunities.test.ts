import { describe, expect, it } from "vitest";
import { localDay } from "../../progress/progress";
import {
  allOpportunities,
  byDeadline,
  checkedLabel,
  deadlineLabel,
  deadlineText,
  findOpportunities,
  isOpen,
  type Opportunity,
  TYPE_LABEL,
  TYPES,
} from "./opportunities";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KEYS = new Set(["id", "title", "org", "type", "description", "deadline", "deadlineNote", "grades", "pay", "location", "url", "checked"]);

/** A "YYYY-MM-DD" that names a day that exists (no Feb 30). */
const isRealDay = (s: string) => DAY.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
const filled = (v: unknown) => typeof v === "string" && v.trim().length > 0 && v === v.trim();

describe("opportunities.json", () => {
  it("has unique kebab-case ids", () => {
    const ids = allOpportunities.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("gives every listing real, complete facts and nothing extra", () => {
    const today = localDay();
    for (const o of allOpportunities) {
      const where = `listing "${o.id}"`;
      for (const k of Object.keys(o)) expect(KEYS.has(k), `${where} has unknown key "${k}"`).toBe(true);
      expect("sample" in o, where).toBe(false);
      expect(filled(o.title), `${where} title`).toBe(true);
      expect(filled(o.org), `${where} org`).toBe(true);
      expect(filled(o.description), `${where} description`).toBe(true);
      expect(o.description.length, `${where} description length`).toBeLessThanOrEqual(240);
      expect(TYPES, where).toContain(o.type);
      expect(o.url, where).toMatch(/^https:\/\//);
      expect(o.url, where).not.toMatch(/example\.(org|com)/);
      if (o.deadline !== null) expect(isRealDay(o.deadline), `${where} deadline`).toBe(true);
      expect(isRealDay(o.checked), `${where} checked`).toBe(true);
      expect(o.checked <= today, `${where} checked is in the future`).toBe(true);
      for (const k of ["deadlineNote", "grades", "pay", "location"] as const) {
        if (k in o) expect(filled(o[k]), `${where} ${k}`).toBe(true);
      }
    }
  });
});

const base = { org: "Test org", description: "A short line.", url: "https://test.invalid/", checked: "2026-12-01" };
const list: Opportunity[] = [
  { ...base, id: "hospital-volunteer", title: "Hospital helper", type: "Volunteering", deadline: null, deadlineNote: "Rolling", grades: "Grades 9 to 12" },
  { ...base, id: "coding-intern", title: "Coding intern", type: "Internship", deadline: "2027-03-15", pay: "Paid", location: "Remote" },
  { ...base, id: "data-talk", title: "Meet a scientist", type: "Career", deadline: "2027-01-10", description: "Hear how robots learn to see." },
  { ...base, id: "park-cleanup", title: "Park cleanup", type: "Volunteering", deadline: null },
];

describe("opportunity logic", () => {
  it("hides listings after their deadline day", () => {
    const o = list[1]!;
    expect(isOpen(o, "2027-03-14")).toBe(true);
    expect(isOpen(o, "2027-03-15")).toBe(true);
    expect(isOpen(o, "2027-03-16")).toBe(false);
    expect(isOpen(list[0]!, "2099-01-01")).toBe(true);
  });

  it("filters by type and by every word typed", () => {
    expect(findOpportunities(list, "All", "")).toHaveLength(list.length);
    expect(findOpportunities(list, "Volunteering", "").map((o) => o.id)).toEqual(["hospital-volunteer", "park-cleanup"]);
    expect(findOpportunities(list, "All", "  HOSPITAL   volunteering ").map((o) => o.id)).toEqual(["hospital-volunteer"]);
    expect(findOpportunities(list, "All", "hospital intern")).toEqual([]);
    expect(findOpportunities(list, "All", "robots").map((o) => o.id)).toEqual(["data-talk"]);
    expect(findOpportunities(list, "Career", "remote")).toEqual([]);
    expect(findOpportunities(list, "All", "undefined")).toEqual([]);
  });

  it("sorts the soonest deadline first and no-date ones last", () => {
    expect([...list].sort(byDeadline).map((o) => o.deadline)).toEqual(["2027-01-10", "2027-03-15", null, null]);
  });

  it("shows dates the same in every time zone", () => {
    expect(deadlineLabel("2027-03-15")).toBe("Mar 15");
    expect(deadlineLabel(null)).toBe("No deadline listed");
    expect(checkedLabel("2026-12-09")).toBe("Dec 9, 2026");
  });

  it("shows the source's words, else the apply-by date, else a plain fallback", () => {
    expect(deadlineText(list[1]!)).toBe("Apply by Mar 15");
    expect(deadlineText(list[0]!)).toBe("Rolling");
    expect(deadlineText({ ...list[1]!, deadlineNote: "Events until Jan 30" })).toBe("Events until Jan 30");
    expect(deadlineText(list[3]!)).toBe("No deadline listed");
  });

  it("has a plain label for every type", () => {
    for (const t of TYPES) expect(filled(TYPE_LABEL[t]), t).toBe(true);
    expect(Object.keys(TYPE_LABEL).sort()).toEqual([...TYPES].sort());
  });

  it("works on an empty list", () => {
    expect(findOpportunities([], "All", "")).toEqual([]);
    expect(findOpportunities([], "Career", "code")).toEqual([]);
    expect([].sort(byDeadline)).toEqual([]);
  });
});
