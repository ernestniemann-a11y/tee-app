import { PlayIcon } from "../../components/icons";
import type { LiveLesson } from "./courses";

/** Where each lesson's video goes. Until one is added to its module file in src/data/courses/, it says so. */
export function VideoSlot({ lesson, onWatched }: { lesson: LiveLesson; onWatched?: () => void }) {
  const { video } = lesson;
  if (video)
    return (
      <section aria-label="Video" className="flex min-w-0 flex-col gap-2.5">
        {/* Captions are drawn into the video itself, so there's no separate captions track. */}
        <video
          src={video.src}
          poster={video.poster}
          controls
          preload="metadata"
          playsInline
          aria-label={`Video: ${lesson.title}`}
          onEnded={onWatched}
          className="aspect-video w-full rounded-2xl border-2 border-line bg-ground"
        />
        <details className="group rounded-xl border border-line bg-panel px-4 py-2.5">
          <summary className="cursor-pointer text-base font-bold text-sky">Read what the video says</summary>
          <div className="mt-2 flex flex-col gap-2 pb-1 text-[17px] leading-normal">
            {video.transcript.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      </section>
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

/** A small poster for a lesson card. Shows the video's own poster once the lesson has one. */
export function VideoThumb({ minutes, poster, state, className = "" }: { minutes: number; poster?: string; state: "play" | "done" | "locked"; className?: string }) {
  return (
    <span aria-hidden className={`relative flex items-center justify-center overflow-hidden rounded-xl ${state === "locked" ? "bg-panel" : "bg-ground"} ${className}`}>
      {poster && state !== "locked" && <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />}
      {state === "play" && (
        <span className="relative flex size-14 items-center justify-center rounded-full bg-lamp text-ground shadow-[0_6px_18px_rgb(0_0_0/0.4)]">
          <PlayIcon size={24} />
        </span>
      )}
      {state !== "locked" && <span className="absolute right-2 bottom-1.5 rounded-md bg-ground px-2 text-sm font-bold text-white">{minutes} min</span>}
    </span>
  );
}
