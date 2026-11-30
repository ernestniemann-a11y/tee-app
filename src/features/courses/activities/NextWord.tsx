import { useState } from "react";
import { panel, raised } from "../../../components/ui";
import type { NextWordActivity } from "../courses";
import type { LabProps } from "./ActivityView";

const TEMPS = { Low: 3, Medium: 1, High: 0.4 } as const;
type Temp = keyof typeof TEMPS;
const NOTES: Record<Temp, string> = {
  Low: "low randomness means the model almost always picks the top word. Safe, but repetitive.",
  Medium: "medium randomness usually picks a likely word, but not always the top one.",
  High: "high randomness flattens the bars, so unusual words get picked more. More creative, more mistakes.",
};

/** Reshape the chances the way "temperature" does in real chatbots, then make them add up to 100. */
export function reshape(words: { word: string; p: number }[], temp: Temp) {
  const raw = words.map((w) => Math.pow(w.p, TEMPS[temp]));
  const total = raw.reduce((a, b) => a + b, 0);
  return words.map((w, i) => ({ word: w.word, chance: raw[i]! / total }));
}

export function NextWord({ activity, onResult }: LabProps<NextWordActivity>) {
  const [words, setWords] = useState<string[]>([]);
  const [temp, setTemp] = useState<Temp>("Medium");
  const [answer, setAnswer] = useState<number | null>(null);
  const round = activity.rounds[words.length];
  const options = round ? reshape(round, temp) : [];
  const { challenge } = activity;

  function modelPicks() {
    let roll = Math.random();
    const pick = options.find((o) => (roll -= o.chance) <= 0) ?? options[0];
    if (pick) setWords([...words, pick.word]);
  }

  function choose(i: number) {
    if (answer !== null) return;
    setAnswer(i);
    const right = i === challenge.answer;
    onResult({ score: right ? 1 : 0.5, summary: right ? "challenge right" : "challenge missed" });
  }

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className={`${raised} px-[22px] py-[18px] text-[32px] leading-tight font-bold`}>
        {activity.start} {words.join(" ")}
        <span className="text-sky">{round ? " ___" : "."}</span>
      </p>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className={`${panel} flex flex-col gap-3 px-5 py-[18px]`}>
          {round ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <h3 className="text-xl font-bold">How likely is each next word?</h3>
                <div role="group" aria-label="Randomness" className="flex items-center gap-1.5">
                  <span className="mr-1 text-[15px] text-soft">Randomness</span>
                  {(Object.keys(TEMPS) as Temp[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={t === temp}
                      onClick={() => setTemp(t)}
                      className={`min-h-11 rounded-lg border-2 px-3 text-[15px] font-bold ${t === temp ? "border-sky bg-sky text-ground" : "border-edge bg-panel hover:border-white"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {options.map((o) => (
                <button
                  key={o.word}
                  type="button"
                  onClick={() => setWords([...words, o.word])}
                  aria-label={`${o.word}, ${Math.round(o.chance * 100)} percent`}
                  className="grid min-h-[50px] grid-cols-[110px_1fr_56px] items-center gap-3 rounded-[10px] border-2 border-line-strong bg-raised px-3.5 text-left text-lg font-bold hover:border-sky"
                >
                  <span>{o.word}</span>
                  <span aria-hidden className="h-3.5 overflow-hidden rounded-full bg-ground">
                    <span className="block h-full bg-sky transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${o.chance * 100}%` }} />
                  </span>
                  <span aria-hidden className="text-right text-sky">
                    {Math.round(o.chance * 100)}%
                  </span>
                </button>
              ))}
              <p className="flex flex-wrap items-center gap-2 text-base text-soft">
                Pick a word, or let the model choose:
                <button type="button" onClick={modelPicks} className="min-h-11 rounded-lg border-2 border-sky px-3.5 text-base font-bold text-sky hover:bg-sky-tint">
                  Model picks
                </button>
              </p>
            </>
          ) : (
            <>
              <h3 className="text-[22px] font-bold">Challenge: {challenge.question}</h3>
              {challenge.options.map((text, i) => {
                const show = answer !== null;
                const look = show && i === challenge.answer ? "border-lamp bg-lamp text-ground" : answer === i ? "border-wrong text-wrong" : "border-line-strong bg-raised enabled:hover:border-sky";
                return (
                  <button
                    key={text}
                    type="button"
                    disabled={show}
                    onClick={() => choose(i)}
                    className={`flex min-h-14 items-center justify-between gap-3 rounded-[10px] border-2 px-4 text-left text-lg font-bold ${look}`}
                  >
                    <span>{text}</span>
                    {show && (i === challenge.answer || i === answer) && <span className="text-base">{i === challenge.answer ? "Right" : "Not this"}</span>}
                  </button>
                );
              })}
              {answer !== null && (
                <p role="status" className="text-[17px] leading-snug">
                  {answer === challenge.answer ? "Right, +30 XP." : "Good try, +15 XP."} {challenge.explain}
                </p>
              )}
            </>
          )}
        </section>
        <section className="flex flex-col gap-3 rounded-2xl bg-sky-tint px-5 py-[18px]">
          <h3 className="text-xl font-bold text-sky">What's happening</h3>
          <p className="text-[17px] leading-normal">
            <b>Tokens:</b> chatbots work in small pieces of words, not whole sentences.
          </p>
          <p className="text-[17px] leading-normal">
            <b>Probability:</b> each bar is how often that word followed these words in the text the model learned from.
          </p>
          <p className="text-[17px] leading-normal">
            <b>Randomness:</b> {NOTES[temp]}
          </p>
        </section>
      </div>
    </div>
  );
}
