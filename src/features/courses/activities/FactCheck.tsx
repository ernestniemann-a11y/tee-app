import { useState } from "react";
import { labXp } from "../../../progress/rules";
import { lampButton, panel, raised } from "../../../components/ui";
import type { FactCheckActivity } from "../courses";
import type { LabProps } from "./ActivityView";

type Mark = "Trust" | "Check" | null;
const nextMark = (m: Mark): Mark => (m === null ? "Trust" : m === "Trust" ? "Check" : null);

export function FactCheck({ activity, onResult }: LabProps<FactCheckActivity>) {
  const { claims } = activity;
  const [marks, setMarks] = useState<Mark[]>(() => claims.map(() => null));
  const [revealed, setRevealed] = useState(false);
  const right = claims.filter((c, i) => marks[i] === (c.real ? "Trust" : "Check")).length;

  function reveal() {
    setRevealed(true);
    onResult({ score: right / claims.length, summary: `${right} of ${claims.length} right` });
  }

  return (
    <div className="flex flex-wrap gap-6">
      <section aria-label="Chat" className={`${panel} flex min-w-0 flex-[3_1_560px] flex-col gap-3.5 rounded-[18px] p-5`}>
        <p className="ml-auto max-w-[70%] rounded-[16px_16px_4px_16px] bg-sky-tint px-4 py-3 text-lg">{activity.question}</p>
        <div className={`${raised} max-w-[92%] rounded-[16px_16px_16px_4px] px-[18px] py-4`}>
          <p className="mb-1 text-[15px] font-bold text-sky">Chatbot</p>
          <p className="text-[19px] leading-[1.9]">
            {claims.map((c, i) => {
              const m = marks[i] ?? null;
              const ok = m === (c.real ? "Trust" : "Check");
              const line = revealed ? (ok ? "border-correct" : "border-wrong") : m ? "border-sky bg-sky-tint" : "border-edge";
              const tag = revealed ? (c.real ? "Real" : "Made up") : m;
              return (
                <button
                  key={c.text}
                  type="button"
                  disabled={revealed}
                  onClick={() => setMarks((prev) => prev.map((x, j) => (j === i ? nextMark(x) : x)))}
                  aria-label={`${c.text} ${revealed ? (c.real ? "Real" : "Made up") : m ? `Marked ${m}` : "Not marked"}`}
                  className={`mr-1 inline rounded-t-md border-b-[3px] px-1.5 py-0.5 text-left ${line} enabled:hover:bg-sky-tint`}
                >
                  {c.text}
                  {tag && <b className={`ml-1.5 text-sm ${revealed ? (c.real ? "text-correct" : "text-wrong") : "text-sky"}`}>{tag}</b>}
                </button>
              );
            })}
          </p>
        </div>
      </section>
      <div className="flex min-w-0 flex-[2_1_360px] flex-col gap-3.5">
        {!revealed ? (
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={reveal} className={`${lampButton} min-h-[60px] px-8 text-[22px]`}>
              Show the truth
            </button>
            <span className="text-[17px] text-soft">
              {marks.filter(Boolean).length} of {claims.length} marked
            </span>
          </div>
        ) : (
          <div className={`${raised} flex flex-col gap-2.5 px-[18px] py-4`}>
            <p role="status" className="text-[22px] font-bold text-sky">
              {right} of {claims.length} right, +{labXp(right / claims.length)} XP
            </p>
            {claims.map((c, i) => (
              <p key={c.text} className="text-base leading-snug">
                <b className={c.real ? "text-correct" : "text-wrong"}>Claim {i + 1}:</b> {c.why}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
