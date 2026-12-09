import data from "../../data/opportunities.json";
import { localDay } from "../../progress/progress";

export const TYPES = ["Career", "Volunteering", "Internship"] as const;
export type OpportunityType = (typeof TYPES)[number];

export interface Opportunity {
  /** kebab-case, unique. */
  id: string;
  title: string;
  org: string;
  type: OpportunityType;
  /** One or two plain sentences, from the source. */
  description: string;
  /** "2027-03-15", or null when the source gives no fixed date. */
  deadline: string | null;
  /** Optional short words from the source when there is no fixed date, e.g. "Rolling" or "Open until filled". */
  deadlineNote?: string;
  /** Optional. Left out when the source does not say. */
  grades?: string;
  pay?: string;
  location?: string;
  /** The real https link. */
  url: string;
  /** The day the listing was last confirmed against its source, "2026-12-09". */
  checked: string;
}

/** Every listing in the file, past ones included. */
export const allOpportunities = data as Opportunity[];

/** Still open on `today` ("YYYY-MM-DD"): no fixed date, or the deadline is today or later. */
export const isOpen = (o: Opportunity, today: string): boolean => o.deadline === null || o.deadline >= today;

/** The listings shown on the site: past deadlines are left out. */
export const opportunities = allOpportunities.filter((o) => isOpen(o, localDay()));

const utcDate = (day: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });

export function deadlineLabel(deadline: string | null): string {
  if (!deadline) return "No deadline listed";
  return utcDate(deadline, { month: "short", day: "numeric" });
}

/** What a row shows for the deadline: the date, else the source's own words, else a plain fallback. */
export function deadlineText(o: Opportunity): string {
  if (o.deadline) return deadlineLabel(o.deadline);
  return o.deadlineNote ?? "No deadline listed";
}

/** "2026-12-09" becomes "Dec 9, 2026". */
export const checkedLabel = (checked: string): string => utcDate(checked, { month: "short", day: "numeric", year: "numeric" });

export function findOpportunities(list: Opportunity[], type: OpportunityType | "All", query: string): Opportunity[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((o) => {
    if (type !== "All" && o.type !== type) return false;
    const text = [o.title, o.org, o.type, o.description, o.grades, o.pay, o.location].filter(Boolean).join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

/** Soonest deadline first. Ones with no fixed date go last. */
export const byDeadline = (a: Opportunity, b: Opportunity) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999");

export const SHORT: Record<OpportunityType, string> = { Career: "Job", Volunteering: "Vol", Internship: "Int" };
