import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useCelebrate } from "../../components/Toast";
import { Chip, darkButton, lit, PageTitle, panel } from "../../components/ui";
import { progressActions } from "../../progress/store";
import { buildPrompt, examples, goals, subjects } from "./buildPrompt";
import { copyText } from "./copyText";

// Copying the same prompt again doesn't earn again. Kept in memory only: what students type is never saved.
const rewarded = new Set<string>();

type Status = { kind: "idle" | "needsTopic" | "failed" } | { kind: "copied"; xp: number };

export function PromptMakerPage() {
  const [subject, setSubject] = useState(subjects.find((s) => s.id === "science") ?? subjects[0]!);
  const [goal, setGoal] = useState(goals[0]!);
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const input = useRef<HTMLInputElement>(null);
  const celebrate = useCelebrate();
  const prompt = buildPrompt(subject, goal, topic);

  useEffect(() => {
    if (status.kind !== "copied") return;
    const timer = setTimeout(() => setStatus({ kind: "idle" }), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    if (!prompt.topic) {
      setStatus({ kind: "needsTopic" });
      input.current?.focus();
      return;
    }
    const text = prompt.before + prompt.topic + prompt.after;
    if (!(await copyText(text))) return setStatus({ kind: "failed" });
    if (rewarded.has(text)) return setStatus({ kind: "copied", xp: 0 });
    rewarded.add(text);
    const reward = progressActions.copyPrompt();
    celebrate(reward);
    setStatus({ kind: "copied", xp: reward.xp });
  }

  const changed =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setStatus({ kind: "idle" });
    };

  return (
    <main className="flex flex-1 flex-wrap gap-6 px-6 pt-3 pb-5 md:px-8">
      <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-2.5">
        <div className="flex flex-col gap-0.5">
          <Link to="/tools" className="self-start text-base font-bold text-sky underline-offset-4 hover:underline">
            Tools <span aria-hidden>/</span> Prompt Maker
          </Link>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <PageTitle tab="Prompt Maker">Make a study prompt</PageTitle>
            <span className="text-base text-soft">Works in any AI chat tool</span>
          </div>
        </div>
        <Step number={1} label="Subject">
          {subjects.map((s) => (
            <Chip key={s.id} on={s.id === subject.id} onClick={() => changed(setSubject)(s)}>
              {s.label}
            </Chip>
          ))}
        </Step>
        <Step number={2} label="Goal">
          {goals.map((g) => (
            <Chip key={g.id} on={g.id === goal.id} onClick={() => changed(setGoal)(g)}>
              {g.label}
            </Chip>
          ))}
        </Step>
        <section className={`${panel} flex flex-col gap-2 px-4 py-3`}>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
            <h2 className="flex items-center gap-2.5 text-lg font-bold">
              <Number n={3} />
              <label htmlFor="topic">Topic</label>
            </h2>
            <p id="topic-error" role="alert" className="text-base font-bold text-wrong empty:hidden">
              {status.kind === "needsTopic" && "Type a topic first"}
            </p>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <span className="text-[15px] text-soft">Try:</span>
              {examples.map((x) => (
                <button key={x} type="button" onClick={() => changed(setTopic)(x)} className="min-h-[34px] rounded-full bg-raised px-3 text-[15px] font-bold text-sky hover:bg-sky-tint">
                  {x}
                </button>
              ))}
            </div>
          </div>
          <input
            ref={input}
            id="topic"
            type="text"
            autoComplete="off"
            maxLength={120}
            value={topic}
            onChange={(e) => changed(setTopic)(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void copy()}
            placeholder="What are you studying?"
            aria-invalid={status.kind === "needsTopic"}
            aria-describedby="topic-error"
            className="h-[52px] w-full rounded-lg border-2 border-edge bg-raised px-3.5 text-[19px] font-bold aria-invalid:border-wrong"
          />
        </section>
      </div>
      <section aria-label="Your prompt" className={`${lit} flex min-w-0 flex-[2_1_380px] flex-col justify-between gap-5 p-7`}>
        <div className="flex flex-col gap-3">
          <p className="text-base font-bold">Your prompt</p>
          <p data-testid="prompt" className="text-2xl leading-[1.42] break-words">
            {prompt.before}
            <strong className="underline decoration-[3px] underline-offset-[5px]">{prompt.topic || "your topic"}</strong>
            {prompt.after}
          </p>
        </div>
        <div className="flex flex-col gap-3.5">
          <div>
            <h2 className="mb-2 text-base font-bold">What makes it work</h2>
            <ul className="flex flex-wrap gap-2">
              {goal.points.map((point) => (
                <li key={point} className="rounded-full bg-ground px-3 py-1.5 text-[15px] font-bold text-white">
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={() => void copy()} className={`${darkButton} min-h-[66px] text-2xl`}>
            <span aria-live="polite">
              {status.kind === "copied" ? (status.xp ? `Copied! +${status.xp} XP` : "Copied!") : status.kind === "failed" ? "Select the text to copy it" : "Copy"}
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}

const Number = ({ n }: { n: number }) => (
  <span aria-hidden className="flex size-7 items-center justify-center rounded-full bg-sky text-base text-ground">
    {n}
  </span>
);

function Step({ number, label, children }: { number: number; label: string; children: ReactNode }) {
  return (
    <fieldset className={`${panel} flex flex-col gap-2 px-4 py-3`}>
      <legend className="sr-only">{label}</legend>
      <h2 aria-hidden className="flex items-center gap-2.5 text-lg font-bold">
        <Number n={number} />
        {label}
      </h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}
