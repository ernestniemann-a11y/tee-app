import { useState } from "react";
import { ComputerIcon } from "../../components/icons";
import { darkButton, More, PageTitle, panel, raised } from "../../components/ui";
import { progressActions, useProgress } from "../../progress/store";

export function SettingsPage() {
  const { xp, lessonsDone, badges } = useProgress();
  const [step, setStep] = useState<"idle" | "asking" | "done">("idle");
  return (
    <main className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-[18px] px-6 py-6 md:px-8">
      <PageTitle tab="Settings">Settings</PageTitle>
      <section className={`${raised} flex gap-[18px] px-6 py-[22px]`}>
        <span className="flex size-[52px] shrink-0 items-center justify-center rounded-xl bg-sky-tint text-sky">
          <ComputerIcon size={28} />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-[22px] font-bold">Saved on this computer</h2>
          <p className="text-[17px] leading-normal text-soft">Your XP, badges and lessons stay in this browser. TEE never asks for your name or email.</p>
          <More label="When could I lose it?" className="text-soft">
            If you switch computers, use a guest window, or your browser data is cleared, your progress starts over.
          </More>
        </div>
      </section>
      <dl className={`${panel} grid grid-cols-3 gap-3 px-6 py-5`}>
        {[
          ["XP", xp],
          ["Lessons done", lessonsDone.length],
          ["Badges", badges.length],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="mt-0.5 text-base text-soft">{label}</dt>
            <dd className="text-[28px] font-bold text-sky">{value}</dd>
          </div>
        ))}
      </dl>
      {step === "idle" && (
        <section className={`${panel} flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 px-6 py-5`}>
          <p className="text-lg">Start over from zero</p>
          <button type="button" onClick={() => setStep("asking")} className="min-h-[54px] rounded-[10px] border-2 border-wrong px-6 text-lg font-bold text-wrong hover:bg-ground">
            Reset my progress
          </button>
        </section>
      )}
      {step === "asking" && (
        <section role="alert" className="lit flex flex-col gap-[18px] rounded-2xl bg-lamp p-6 text-ground">
          <h2 className="text-[26px] font-bold">Erase your XP, badges and lessons?</h2>
          <div className="flex flex-wrap gap-3">
            <button type="button" autoFocus onClick={() => setStep("idle")} className={`${darkButton} min-h-[58px] text-xl`}>
              Keep my progress
            </button>
            <button
              type="button"
              onClick={() => {
                progressActions.reset();
                setStep("done");
              }}
              className="min-h-[58px] rounded-[10px] border-2 border-ground px-7 text-xl font-bold hover:bg-white"
            >
              Reset my progress
            </button>
          </div>
        </section>
      )}
      {step === "done" && (
        <p role="status" className={`${panel} px-6 py-5 text-xl font-bold`}>
          Progress reset
        </p>
      )}
    </main>
  );
}
