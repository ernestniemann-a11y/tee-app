import { useState } from "react";
import { labXp } from "../../../progress/rules";
import { lampButton, raised } from "../../../components/ui";
import type { SpotTheAiActivity } from "../courses";
import type { LabProps } from "./ActivityView";

export function SpotTheAi({ activity, onResult }: LabProps<SpotTheAiActivity>) {
  const { items } = activity;
  const [picked, setPicked] = useState<boolean[]>(() => items.map(() => false));
  const [checked, setChecked] = useState(false);
  const right = items.filter((item, i) => picked[i] === item.ai).length;

  function check() {
    setChecked(true);
    onResult({ score: right / items.length, summary: `${right} of ${items.length} right` });
  }

  return (
    <div className="flex flex-wrap gap-7">
      <div role="group" aria-label="A pretend phone" className={`${raised} grid flex-[0_0_330px] grid-cols-2 content-start gap-3 rounded-[36px] px-[18px] py-[26px]`}>
        {items.map((item, i) => {
          const on = !!picked[i];
          const look = checked
            ? on === item.ai
              ? "border-correct"
              : "border-wrong"
            : on
              ? "border-sky bg-sky-tint shadow-glow"
              : "border-line-strong hover:border-edge";
          const mark = checked ? (item.ai ? (on ? "AI, you got it" : "AI, missed") : on ? "Not AI" : "Not AI, right") : on ? "Picked" : "";
          return (
            <button
              key={item.name}
              type="button"
              aria-pressed={on}
              disabled={checked}
              onClick={() => setPicked((prev) => prev.map((p, j) => (j === i ? !p : p)))}
              className={`flex min-h-[116px] flex-col items-center justify-center gap-1.5 rounded-[18px] border-[3px] bg-panel p-2.5 text-base leading-tight font-bold ${look}`}
            >
              <span aria-hidden className="flex size-10 items-center justify-center rounded-xl bg-ground text-[15px] text-sky">
                {item.icon}
              </span>
              {item.name}
              <span className="text-sm">{mark}</span>
            </button>
          );
        })}
      </div>
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
        {!checked ? (
          <div className="flex items-center gap-[18px]">
            <button type="button" onClick={check} className={`${lampButton} min-h-[60px] px-9 text-[22px]`}>
              Check my picks
            </button>
            <span className="text-[17px] text-soft">{picked.filter(Boolean).length} picked</span>
          </div>
        ) : (
          <div className={`${raised} flex flex-col gap-2 px-[18px] py-4`}>
            <p role="status" className="mb-1 text-[22px] font-bold text-sky">
              {right} of {items.length} right, +{labXp(right / items.length)} XP
            </p>
            {items.map((item) => (
              <p key={item.name} className="text-base leading-snug">
                <b className={item.ai ? "text-sky" : "text-soft"}>
                  {item.name} ({item.ai ? "AI" : "not AI"}):
                </b>{" "}
                {item.why}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
