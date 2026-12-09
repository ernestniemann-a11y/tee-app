import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { useCelebrate } from "../../components/Toast";
import { darkButton, lit, PageTitle, panel } from "../../components/ui";
import { progressActions } from "../../progress/store";
import { buildPrompt, classSuggestions, fill, goals, tidy, ui } from "./buildPrompt";
import { copyText } from "./copyText";

// Copying the same prompt again doesn't earn again. Kept in memory only: what students type is never saved.
const rewarded = new Set<string>();

/** What was just copied: the prompt ("prompt") or a follow-up (its text). */
type Status = { kind: "idle" | "needsInput" } | { kind: "failed" } | { kind: "copied"; what: string; xp: number };

const field = "w-full rounded-lg border-2 border-edge bg-raised px-3 aria-invalid:border-wrong";

export function PromptMakerPage() {
  const [className, setClassName] = useState("");
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState(goals[0]!);
  const [details, setDetails] = useState(["", ""]);
  const [showWhy, setShowWhy] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const classInput = useRef<HTMLInputElement>(null);
  const topicInput = useRef<HTMLInputElement>(null);
  const celebrate = useCelebrate();
  const prompt = buildPrompt({ className, topic, goal, details });
  const hasClass = tidy(className) !== "";
  const hasTopic = tidy(topic) !== "";
  const missing = status.kind === "needsInput";

  useEffect(() => {
    if (status.kind !== "copied") return;
    const timer = setTimeout(() => setStatus({ kind: "idle" }), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  const changed =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setStatus({ kind: "idle" });
    };

  async function copy() {
    if (!hasClass || !hasTopic) {
      setStatus({ kind: "needsInput" });
      (hasClass ? topicInput : classInput).current?.focus();
      return;
    }
    if (!(await copyText(prompt.text))) return setStatus({ kind: "failed" });
    if (rewarded.has(prompt.text)) return setStatus({ kind: "copied", what: "prompt", xp: 0 });
    rewarded.add(prompt.text);
    const reward = progressActions.copyPrompt();
    celebrate(reward);
    setStatus({ kind: "copied", what: "prompt", xp: reward.xp });
  }

  async function copyFollowUp(text: string) {
    setStatus((await copyText(text)) ? { kind: "copied", what: text, xp: 0 } : { kind: "failed" });
  }

  const copiedPrompt = status.kind === "copied" && status.what === "prompt";
  const copiedMessage = status.kind === "copied" ? (status.xp ? fill(ui.copiedXp, { xp: String(status.xp) }) : ui.copied) : "";
  const onEnter = (e: KeyboardEvent) => e.key === "Enter" && void copy();

  return (
    <main className="flex flex-1 flex-col gap-5 px-6 pt-3 pb-4 md:px-8 lg:flex-row">
      <div className="flex min-w-0 flex-col gap-2.5 lg:flex-[1.5_1_0%]">
        <div className="flex flex-col">
          <Link to="/tools" className="self-start text-base font-bold text-sky underline-offset-4 hover:underline">
            Tools <span aria-hidden>/</span> {ui.breadcrumb}
          </Link>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <PageTitle tab={ui.breadcrumb} className="text-[30px] leading-[1.1]">
              {ui.title}
            </PageTitle>
            <span className="text-[15px] text-soft">{ui.privacy}</span>
          </div>
        </div>

        <section className={`${panel} flex flex-wrap gap-x-4 gap-y-3 px-4 py-2.5`}>
          <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1.5">
            <div className="flex min-h-7 flex-wrap items-center gap-x-2.5 gap-y-1">
              <StepTitle n={1}>
                <label htmlFor="pm-class">{ui.classLabel}</label>
              </StepTitle>
              {hasClass && (
                <span data-testid="family-tag" className="rounded-full bg-sky-tint px-2.5 py-0.5 text-sm font-bold text-sky">
                  {fill(ui.familyTag, { family: prompt.family.label })}
                </span>
              )}
            </div>
            <input
              ref={classInput}
              id="pm-class"
              type="text"
              list="pm-class-suggestions"
              autoComplete="off"
              maxLength={60}
              value={className}
              onChange={(e) => changed(setClassName)(e.target.value)}
              placeholder={ui.classPlaceholder}
              aria-invalid={missing && !hasClass}
              aria-describedby="pm-error"
              className={`${field} h-12 text-lg font-bold`}
            />
            <datalist id="pm-class-suggestions">
              {classSuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="flex min-w-0 flex-[1.3_1_260px] flex-col gap-1.5">
            <div className="flex min-h-7 items-center">
              <StepTitle n={2}>
                <label htmlFor="pm-topic">{ui.topicLabel}</label>
              </StepTitle>
            </div>
            <input
              ref={topicInput}
              id="pm-topic"
              type="text"
              autoComplete="off"
              maxLength={120}
              value={topic}
              onChange={(e) => changed(setTopic)(e.target.value)}
              onKeyDown={onEnter}
              placeholder={ui.topicPlaceholder}
              aria-invalid={missing && !hasTopic}
              aria-describedby="pm-error"
              className={`${field} h-12 text-lg font-bold`}
            />
          </div>
        </section>

        <fieldset className={`${panel} flex flex-col gap-2 px-4 py-2.5`}>
          <legend className="sr-only">{ui.goalLabel}</legend>
          <StepTitle n={3} hidden>
            {ui.goalLabel}
          </StepTitle>
          <div className="flex flex-wrap gap-2">
            {goals.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={g.id === goal.id}
                onClick={() => changed(setGoal)(g)}
                className={`min-h-11 rounded-lg border-2 px-3 text-[15px] font-bold ${g.id === goal.id ? "border-sky bg-sky text-ground" : "border-edge hover:border-white"}`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={`${panel} flex flex-col gap-1.5 px-4 py-2.5`}>
          <legend className="sr-only">
            {ui.detailsLabel} {ui.optional}
          </legend>
          <StepTitle n={4} hidden>
            {ui.detailsLabel} <span className="text-[15px] font-normal text-soft">{ui.optional}</span>
          </StepTitle>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {goal.details.map((label, i) => (
              <div key={i} className="flex min-w-0 flex-[1_1_240px] flex-col gap-1">
                <label htmlFor={`pm-detail-${i}`} className="text-[15px] font-bold text-soft">
                  {label}
                </label>
                <input
                  id={`pm-detail-${i}`}
                  type="text"
                  autoComplete="off"
                  maxLength={160}
                  value={details[i]}
                  onChange={(e) => changed(setDetails)(details.map((d, j) => (j === i ? e.target.value : d)))}
                  onKeyDown={onEnter}
                  className={`${field} h-11 text-[17px]`}
                />
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      <section aria-label={ui.promptLabel} className={`${lit} flex min-w-0 flex-col gap-3 px-5 py-4 lg:flex-[1_1_0%]`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-bold">{ui.promptLabel}</p>
          <button
            type="button"
            aria-pressed={showWhy}
            onClick={() => setShowWhy(!showWhy)}
            className={`min-h-11 rounded-full border-2 border-ground px-3.5 text-[15px] font-bold ${showWhy ? "bg-ground text-white" : "hover:bg-white/50"}`}
          >
            {showWhy ? ui.hideWhy : ui.showWhy}
          </button>
        </div>

        {/* Below lg the panel sits under the steps and grows; from lg up the parts scroll inside it so the page never does. */}
        <div className="relative flex-1 lg:min-h-28">
          <div
            tabIndex={0}
            role="group"
            aria-label={ui.partsLabel}
            data-testid="prompt"
            className="flex flex-col gap-2.5 rounded-md pr-1.5 lg:absolute lg:inset-0 lg:overflow-y-auto"
          >
            {prompt.parts.map((part) => (
              <div key={part.id} className="flex flex-col gap-1">
                <span className="self-start rounded-md bg-ground px-2 py-0.5 text-[13px] font-bold tracking-[0.04em] text-white">{part.label}</span>
                <p className="text-[16.5px] leading-[1.38] break-words">{part.text}</p>
                {showWhy && (
                  <p className="rounded-md bg-white/55 px-2.5 py-1 text-[14.5px] leading-[1.35]">
                    <strong>{ui.whyPrefix}</strong> {part.why}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <p id="pm-error" role="alert" className="flex items-center gap-2 text-base font-bold empty:hidden">
            {missing && (
              <>
                <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ground text-sm text-lamp">
                  !
                </span>
                {ui.needsClassAndTopic}
              </>
            )}
            {status.kind === "failed" && ui.copyFailed}
          </p>
          <button type="button" onClick={() => void copy()} className={`${darkButton} min-h-[58px] text-[22px]`}>
            {copiedPrompt ? copiedMessage : ui.copy}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[15px] font-bold">{ui.thenTry}</span>
            {goal.followUps.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => void copyFollowUp(text)}
                className="min-h-11 rounded-full border-2 border-ground px-3 text-[15px] font-bold hover:bg-white/50"
              >
                {status.kind === "copied" && status.what === text ? ui.copied : text}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="sr-only">
            {copiedMessage}
          </p>
        </div>
      </section>
    </main>
  );
}

/** A numbered step heading. `hidden` hides it from screen readers when a legend already names the step. */
function StepTitle({ n, hidden = false, children }: { n: number; hidden?: boolean; children: ReactNode }) {
  return (
    <h2 aria-hidden={hidden || undefined} className="flex items-center gap-2.5 text-lg font-bold">
      <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sky text-base text-ground">
        {n}
      </span>
      {children}
    </h2>
  );
}
