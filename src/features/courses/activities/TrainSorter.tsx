import { useState } from "react";
import { labXp } from "../../../progress/rules";
import { lampButton, outlineButton, raised } from "../../../components/ui";
import type { Shape, TrainSorterActivity } from "../courses";
import type { LabProps } from "./ActivityView";

function Creature({ shape, size }: { shape: Shape; size: number }) {
  return (
    <svg role="img" aria-label={shape === "round" ? "A round creature" : "A spiky creature"} width={size} height={size} viewBox="0 0 80 80" className="shrink-0">
      {shape === "round" ? (
        <circle cx="40" cy="42" r="26" fill="var(--color-sky)" />
      ) : (
        <path d="M40 6l8 18 19-6-7 19 16 9-17 7 4 19-17-9-12 15-5-19-18 2 10-16-14-12 19-3z" fill="var(--color-wrong)" />
      )}
      <circle cx="33" cy="39" r="4" fill="var(--color-ground)" />
      <circle cx="47" cy="39" r="4" fill="var(--color-ground)" />
    </svg>
  );
}

/** A toy model: it guesses whatever label you gave most often to creatures of the same shape. */
function guess(shape: Shape, train: Shape[], labels: (string | null)[]): string | null {
  const counts = new Map<string, number>();
  train.forEach((s, i) => {
    const l = labels[i];
    if (s === shape && l) counts.set(l, (counts.get(l) ?? 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function TrainSorter({ activity, onResult }: LabProps<TrainSorterActivity>) {
  const { train, test, labels: names } = activity;
  const truth = (s: Shape) => (s === "round" ? names[0] : names[1]);
  const [labels, setLabels] = useState<(string | null)[]>(() => train.map(() => null));
  const [tested, setTested] = useState(false);
  const [tried, setTried] = useState(false);
  const results = test.map((s) => ({ shape: s, guess: guess(s, train, labels), ok: guess(s, train, labels) === truth(s) }));
  const right = results.filter((r) => r.ok).length;
  const ready = labels.every(Boolean);

  function trainIt() {
    if (!ready) return setTried(true);
    setTested(true);
    onResult({ score: right / test.length, summary: `${right} of ${test.length} right` });
  }

  function relabel() {
    setTested(false);
    onResult(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <ol className="grid grid-cols-3 gap-3 lg:grid-cols-6">
        {train.map((shape, i) => (
          <li key={i} className={`${raised} flex flex-col items-center gap-2.5 rounded-[14px] p-3`}>
            <span className="text-sm text-soft">Example {i + 1}</span>
            <Creature shape={shape} size={78} />
            <div role="group" aria-label={`Label example ${i + 1}`} className="grid w-full grid-cols-2 gap-1.5">
              {names.map((name) => {
                const on = labels[i] === name;
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={on}
                    disabled={tested}
                    onClick={() => {
                      setLabels((prev) => prev.map((l, j) => (j === i ? name : l)));
                      setTried(false);
                    }}
                    className={`min-h-11 rounded-lg border-2 text-[15px] font-bold ${on ? "border-sky bg-sky text-ground" : "border-edge bg-raised enabled:hover:border-white"}`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      {!tested ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={trainIt} className={`${lampButton} min-h-[60px] px-9 text-[22px]`}>
            Train the model
          </button>
          <span role="status" className="text-[17px] font-bold text-wrong">
            {tried && !ready && `Label all ${train.length} examples first`}
          </span>
        </div>
      ) : (
        <div className={`${raised} flex flex-col gap-3.5 p-[18px]`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h3 className="text-[22px] font-bold">Test: {test.length} new creatures</h3>
            <p role="status" className="text-[22px] font-bold text-sky">
              {right} of {test.length} right, +{labXp(right / test.length)} XP
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {results.map((r, i) => (
              <li key={i} className={`flex items-center gap-3 rounded-xl border-2 bg-panel p-3 ${r.ok ? "border-correct" : "border-wrong"}`}>
                <Creature shape={r.shape} size={54} />
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] text-soft">Model says</span>
                  <span className="text-xl font-bold">{r.guess}</span>
                  <span className={`text-[15px] font-bold ${r.ok ? "text-correct" : "text-wrong"}`}>{r.ok ? "Right" : "Wrong"}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-lg leading-normal">
            {right === test.length
              ? `Clean labels, clean results. The model found the pattern you taught it: round is ${names[0]}, spiky is ${names[1]}.`
              : "The model copied your mistakes. It only knows what your labels taught it, which is why bad training data makes bad AI."}
          </p>
          <button type="button" onClick={relabel} className={`${outlineButton} min-h-14 self-start px-6 text-lg`}>
            Relabel and try again
          </button>
        </div>
      )}
    </div>
  );
}
