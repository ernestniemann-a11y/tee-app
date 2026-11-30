import data from "../../data/tools.json";

export interface Tool {
  id: string;
  name: string;
  description: string;
  /** Where it opens. Tools marked "soon" have none yet. */
  path?: string;
  status: "live" | "soon";
  tags: string[];
}

export const tools = data as Tool[];
