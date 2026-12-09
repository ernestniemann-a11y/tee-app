import { describe, expect, it } from "vitest";
import { tools } from "./tools";

const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

describe("tools.json", () => {
  it("has unique tools, and every live one opens somewhere", () => {
    unique(tools.map((t) => t.id));
    for (const t of tools) if (t.status === "live") expect(t.path).toMatch(/^\/tools\//);
  });
});
