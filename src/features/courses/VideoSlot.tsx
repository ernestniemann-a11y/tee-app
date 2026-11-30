import { PlayIcon } from "../../components/icons";
import type { Lesson } from "./courses";

/** Where each lesson's video goes. Until one is added to courses.json, it says so. */
export function VideoSlot({ lesson }: { lesson: Lesson }) {
  if (lesson.video)
    return (
      <video src={lesson.video} controls preload="metadata" className="aspect-video w-full rounded-2xl bg-black">
        <track kind="captions" />
      </video>
    );
  return (
    <section aria-label="Video" className="flex aspect-video flex-col items-center justify-center gap-3.5 rounded-2xl border-2 border-dashed border-sky bg-panel px-6 text-center">
      <span aria-hidden className="flex size-[84px] items-center justify-center rounded-full border-[3px] border-sky text-sky">
        <PlayIcon size={34} />
      </span>
      <p className="text-2xl font-bold">Video coming soon</p>
      <p className="text-base text-soft">Read the key ideas, then try the lab.</p>
    </section>
  );
}

/** A small poster for a lesson card. */
export function VideoThumb({ minutes, state, className = "" }: { minutes: number; state: "play" | "done" | "locked"; className?: string }) {
  return (
    <span aria-hidden className={`relative flex items-center justify-center overflow-hidden rounded-xl ${state === "locked" ? "bg-panel" : "bg-ground"} ${className}`}>
      {state === "play" && (
        <span className="flex size-14 items-center justify-center rounded-full bg-lamp text-ground shadow-[0_6px_18px_rgb(0_0_0/0.4)]">
          <PlayIcon size={24} />
        </span>
      )}
      {state !== "locked" && <span className="absolute right-2 bottom-1.5 rounded-md bg-ground px-2 text-sm font-bold text-white">{minutes} min</span>}
    </span>
  );
}
