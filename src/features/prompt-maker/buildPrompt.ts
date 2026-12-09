import data from "../../data/prompts.json";

export const { ui, goals, families, general, classSuggestions } = data;
export type Goal = (typeof goals)[number];
export type Family = (typeof families)[number];

export type PromptPart = { id: string; label: string; text: string; why: string };
export type Prompt = { family: Family; parts: PromptPart[]; text: string };

/** Trims and collapses the spaces in what a student typed. Nothing else is changed. */
export const tidy = (typed: string) => typed.trim().replace(/\s+/g, " ");

/**
 * Fills `{name}` blanks in one pass. Values are inserted as they are, so a student who types
 * `{topic}` or `$&` gets exactly that back. Unknown blanks are left in place (the tests catch them).
 */
export const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (blank, name: string) => (Object.hasOwn(values, name) ? values[name]! : blank));

const words = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Where a keyword first matches as whole words, or -1. A trailing `*` lets its last word match the start of a word. */
function findKeyword(tokens: string[], keyword: string): number {
  const prefix = keyword.endsWith("*");
  const parts = words(keyword);
  for (let i = 0; i + parts.length <= tokens.length; i++) {
    const hit = parts.every((part, j) => (prefix && j === parts.length - 1 ? tokens[i + j]!.startsWith(part) : tokens[i + j] === part));
    if (hit) return i;
  }
  return -1;
}

/**
 * Picks the subject family for a typed class. The keyword that shows up first wins, and on a tie the
 * longer one ("language arts" beats "language"). A family's `beats` list overrides that: if it matches
 * anywhere, it wins over those families ("Latin American History" is History, not Language).
 * With no match it's the general family.
 */
export function matchFamily(className: string): Family {
  const tokens = words(className);
  const beats = (a: Family, b: Family) => ((a as { beats?: string[] }).beats ?? []).includes(b.id);
  let best: { family: Family; at: number; size: number } | undefined;
  for (const family of families)
    for (const keyword of family.keywords) {
      const at = findKeyword(tokens, keyword);
      const size = words(keyword).length;
      if (at < 0) continue;
      if (!best || beats(family, best.family) || (!beats(best.family, family) && (at < best.at || (at === best.at && size > best.size))))
        best = { family, at, size };
    }
  return best?.family ?? general;
}

export type PromptInput = { className: string; topic: string; goal: Goal; details?: [string, string] | string[] };

/** Builds the five parts of the prompt and the text to copy (the parts without their labels). */
export function buildPrompt({ className, topic, goal, details = [] }: PromptInput): Prompt {
  const cls = tidy(className) || data.placeholders.class;
  const top = tidy(topic) || data.placeholders.topic;
  const family = tidy(className) ? matchFamily(className) : general;
  const detailText = goal.details
    .map((label, i) => {
      const value = tidy(details[i] ?? "");
      if (!value) return "";
      return " " + fill(data.detailFormat, { label, value }) + (/[.!?]$/.test(value) ? "" : ".");
    })
    .join("");
  const values = {
    class: cls,
    topic: top,
    details: detailText,
    task: fill(goal.task, { topic: top }),
    rule: family.rule,
    honesty: data.honesty,
  };
  const parts = data.parts.map((part) => ({ id: part.id, label: part.label, why: part.why, text: fill(part.text, values) }));
  return { family, parts, text: parts.map((p) => p.text).join("\n\n") };
}
