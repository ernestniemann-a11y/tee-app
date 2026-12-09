import { Link } from "react-router";
import { FlameIcon, InfoIcon, StarIcon } from "../../components/icons";
import { PILLARS } from "../../components/Layout";
import { darkButton, LetterTile, lit, PageTitle, panel, raised, Ring, Tag } from "../../components/ui";
import { BADGES } from "../../progress/badges";
import { currentStreak, localDay, type Progress } from "../../progress/progress";
import { levelOf, XP_PER_LEVEL, xpIntoLevel } from "../../progress/rules";
import { useProgress } from "../../progress/store";
import { courses, doneCount, isLive, lessonKey, lessonPath, moduleNumber, nextLesson, soonCount, totalLessons } from "../courses/courses";
import { VideoThumb } from "../courses/VideoSlot";
import { deadlineLabel, opportunities, TYPES } from "../explore/opportunities";
import { tools } from "../tools/tools";

export function HomePage() {
  const progress = useProgress();
  const next = nextLesson(progress);
  const isNew = progress.lessonsDone.length === 0 && progress.promptsCopied === 0;
  const first = courses.find((c) => c.lessons.some(isLive));
  const firstLesson = first?.lessons.find(isLive);
  const done = courses.reduce((sum, c) => sum + doneCount(c, progress), 0);
  const ready = totalLessons() - soonCount();
  return (
    <main className="flex flex-1 flex-col gap-3.5 px-6 pt-4 pb-5 md:px-8">
      <section className="flex flex-wrap items-center gap-x-[18px] gap-y-2.5 rounded-[14px] bg-sky-tint px-5 py-2.5">
        <span className="text-sky">
          <InfoIcon size={24} />
        </span>
        <p className="flex-[1_1_400px] text-[17px] leading-snug">TEE helps you use AI well: make better study prompts, learn how AI really works, and find what to do next.</p>
        {isNew && first && firstLesson && (
          <Link to={lessonPath(first, firstLesson)} className="text-[17px] font-bold text-sky underline">
            New here? Start with lesson 1
          </Link>
        )}
      </section>
      <div className="grid flex-1 gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {next ? (
          <section className={`${lit} flex flex-wrap items-center gap-x-7 gap-y-5 p-5`}>
            <VideoThumb minutes={next.lesson.minutes} poster={next.lesson.video?.poster} state="play" className="h-[170px] flex-[0_0_280px]" />
            <div className="flex flex-[1_1_280px] flex-col gap-3.5">
              <p className="text-[17px] font-bold">
                Up next in Module {moduleNumber(next.course)}, lesson {next.number} of {totalLessons()}
              </p>
              <PageTitle tab="Home" className="text-[52px] leading-none tracking-[-0.02em]">
                {next.lesson.title}
              </PageTitle>
              <div className="flex flex-wrap gap-2">
                <Tag className="border-2 border-ground font-bold">Video</Tag>
                <Tag className="border-2 border-ground font-bold">Lab: {next.lesson.activity.title}</Tag>
              </div>
              <Link to={lessonPath(next.course, next.lesson)} className={`${darkButton} min-h-[60px] self-start px-10 text-[22px]`}>
                {progress.lessonsDone.length ? "Continue" : "Start"}
              </Link>
            </div>
          </section>
        ) : (
          <section className={`${lit} flex flex-col justify-center gap-4 p-8`}>
            <p className="text-[17px] font-bold">{soonCount() ? "You finished every lesson that's out so far" : "You finished every lesson"}</p>
            <PageTitle tab="Home" className="text-[56px] leading-none tracking-[-0.02em]">
              {soonCount() ? "More lessons are coming soon" : "Put it to work"}
            </PageTitle>
            <Link to="/tools/prompt-maker" className={`${darkButton} min-h-[60px] self-start px-10 text-[22px]`}>
              Make a study prompt
            </Link>
          </section>
        )}
        <Stats progress={progress} />
      </div>
      <div className="grid gap-3.5 md:grid-cols-3">
        <PillarCard index={0} text="AI tools that help you study. Start with Prompt Maker.">
          {tools.map((t) => (
            <Tag key={t.id}>{t.status === "live" ? t.name : `${t.name}: soon`}</Tag>
          ))}
        </PillarCard>
        <PillarCard index={1} text="Short videos and hands-on labs about how AI works.">
          <span role="img" aria-label={`${done} of ${ready} lessons done${soonCount() ? `, ${soonCount()} more coming soon` : ""}`} className="flex w-full gap-1.5">
            {courses.flatMap((c) =>
              c.lessons.map((l) => (
                <span key={lessonKey(c, l)} className={`h-2 flex-1 rounded ${!isLive(l) ? "bg-line" : progress.lessonsDone.includes(lessonKey(c, l)) ? "bg-sky" : "bg-line-strong"}`} />
              )),
            )}
          </span>
        </PillarCard>
        <PillarCard index={2} text={exploreLine()}>
          {TYPES.map((type) => (
            <Tag key={type}>
              {opportunities.filter((o) => o.type === type).length} {type.toLowerCase()}
            </Tag>
          ))}
        </PillarCard>
      </div>
    </main>
  );
}

function exploreLine() {
  const today = localDay();
  const soonest = opportunities
    .map((o) => o.deadline)
    .filter((d): d is string => !!d && d >= today)
    .sort()[0];
  return `${opportunities.length} things to try.${soonest ? ` Next deadline: ${deadlineLabel(soonest)}.` : ""}`;
}

function PillarCard({ index, text, children }: { index: number; text: string; children: React.ReactNode }) {
  const p = PILLARS[index]!;
  return (
    <Link to={p.to} className={`${panel} flex flex-col gap-2 px-5 py-3.5 hover:border-edge`}>
      <span className="flex items-center gap-3">
        <LetterTile letter={p.letter} />
        <span className="flex flex-col">
          <span className="text-xl font-bold">{p.word}</span>
          <span className="text-[15px] text-soft">{p.feature}</span>
        </span>
      </span>
      <span className="text-base leading-snug text-soft">{text}</span>
      <span className="flex flex-wrap gap-2 text-sm">{children}</span>
    </Link>
  );
}

function Stats({ progress }: { progress: Progress }) {
  const { xp, badges } = progress;
  const level = levelOf(xp);
  const streak = currentStreak(progress, localDay());
  return (
    <section aria-label="Your progress" className={`${raised} flex flex-col justify-between gap-3 p-5`}>
      <div className="flex items-center gap-[18px]">
        <Ring value={xpIntoLevel(xp)} max={XP_PER_LEVEL} size={104} stroke={11} label={`Level ${level}, ${xpIntoLevel(xp)} of ${XP_PER_LEVEL} XP to the next level`}>
          <span className="text-[26px] font-bold">{level}</span>
          <span className="mt-1 text-[13px] text-soft">level</span>
        </Ring>
        <span className="flex flex-col gap-1">
          <span className="text-[26px] font-bold">{xp} XP</span>
          <span className="text-base text-soft">
            {XP_PER_LEVEL - xpIntoLevel(xp)} to level {level + 1}
          </span>
        </span>
      </div>
      <div className="flex gap-2.5">
        <span className="flex flex-1 items-center gap-2 rounded-xl bg-panel px-3 py-2.5 text-base">
          <span className="text-sky">
            <FlameIcon size={22} />
          </span>
          <span>
            <b>{streak}</b>-day streak
          </span>
        </span>
        <span className="flex flex-1 items-center gap-2 rounded-xl bg-panel px-3 py-2.5 text-base">
          <span className="text-sky">
            <StarIcon size={22} />
          </span>
          <span>
            <b>{badges.length}</b> of {BADGES.length} badges
          </span>
        </span>
      </div>
      <div>
        <h2 className="mb-2 text-[15px] font-bold text-sky">Badges</h2>
        <ul className="flex gap-2.5">
          {BADGES.map((b) => {
            const has = badges.includes(b.id);
            return (
              <li
                key={b.id}
                title={`${b.name}: ${has ? "earned" : b.how}`}
                className={`flex size-11 items-center justify-center rounded-full text-[15px] font-bold ${has ? "bg-sky text-ground" : "border-2 border-dashed border-edge text-soft"}`}
              >
                <span aria-hidden>{b.short}</span>
                <span className="sr-only">
                  {b.name}, {has ? "earned" : `not yet: ${b.how}`}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
