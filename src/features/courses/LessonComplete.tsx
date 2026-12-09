import * as m from "framer-motion/m";
import { Link } from "react-router";
import { darkButton, lit, PageTitle, panel, raised, Ring } from "../../components/ui";
import { BADGES } from "../../progress/badges";
import type { Reward } from "../../progress/progress";
import { labXp, XP } from "../../progress/rules";
import { useProgress } from "../../progress/store";
import { doneCount, lessonPath, moduleNumber, nextLesson, soonCount, type Course, type LiveLesson } from "./courses";
import type { LabResult } from "./LessonPage";
import { LessonHeader } from "./LessonHeader";

export function LessonComplete({ course, lesson, number, reward, firstTime, result }: { course: Course; lesson: LiveLesson; number: number; reward: Reward; firstTime: boolean; result: LabResult }) {
  const progress = useProgress();
  const done = doneCount(course, progress);
  const total = course.lessons.length;
  const next = nextLesson(progress);
  const rows: [string, number][] = firstTime
    ? [
        [`Lab: ${lesson.activity.title}, ${result.summary}`, labXp(result.score)],
        ["Finished the lesson", XP.lessonFinished],
      ]
    : reward.xp > 0
      ? [[`Beat your best lab score, ${result.summary}`, reward.xp]]
      : [];

  return (
    <div className="flex min-h-dvh flex-col">
      <LessonHeader course={course} number={number} step={2} />
      <main className="mx-auto grid w-full max-w-[1240px] flex-1 gap-6 px-6 py-7 md:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className={`${raised} flex flex-col justify-between gap-5 rounded-[18px] p-8`}>
          <div>
            <PageTitle tab={`${lesson.title} complete`} className="text-[40px] leading-[1.1]">
              Lesson complete
            </PageTitle>
            <p className="mt-1.5 text-[19px] text-soft">{lesson.title}</p>
          </div>
          <m.p
            data-testid="earned"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 16 }}
            className="origin-bottom-left text-[96px] leading-[0.95] font-bold tracking-[-0.03em] text-sky xl:text-[110px]"
          >
            +{reward.xp} XP
          </m.p>
          {rows.length ? (
            <dl className="rounded-[14px] bg-panel px-[18px] py-1.5">
              {rows.map(([label, xp]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-line-strong py-2.5 text-lg last:border-0">
                  <dt>{label}</dt>
                  <dd className="font-bold">+{xp}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="rounded-[14px] bg-panel px-[18px] py-3.5 text-lg">No new XP this time. Beat your best lab score to earn more.</p>
          )}
        </section>
        <div className="flex flex-col gap-[18px]">
          <section className={`${panel} flex items-center gap-[18px] px-5 py-[18px]`}>
            <Ring value={done} max={total} size={84} stroke={10} label={`${done} of ${total} lessons done`}>
              <span className="text-xl font-bold">
                {done}/{total}
              </span>
            </Ring>
            <span className="flex flex-col gap-1">
              <span className="text-[22px] font-bold">
                Module {moduleNumber(course)}: {course.title}
              </span>
              <span className="text-[17px] text-soft">{done === total ? "Module complete" : `${done} of ${total} lessons done`}</span>
            </span>
          </section>
          {reward.badges.map((id, i) => {
            const badge = BADGES.find((b) => b.id === id)!;
            return (
              <m.section
                key={id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 + i * 0.2 }}
                className={`${panel} flex items-center gap-4 px-5 py-4`}
              >
                <span aria-hidden className="flex size-[52px] items-center justify-center rounded-full bg-sky text-[17px] font-bold text-ground shadow-glow">
                  {badge.short}
                </span>
                <span className="flex flex-col">
                  <span className="text-base text-soft">New badge</span>
                  <span className="text-[22px] font-bold">{badge.name}</span>
                </span>
              </m.section>
            );
          })}
          <section className={`${lit} flex flex-1 flex-col justify-between gap-3.5 p-5`}>
            {next ? (
              <>
                <div>
                  <p className="text-base font-bold">Up next, lesson {next.number}</p>
                  <h2 className="mt-1 text-[30px] leading-[1.1] font-bold">{next.lesson.title}</h2>
                  <p className="mt-1.5 text-[17px]">Lab: {next.lesson.activity.title}</p>
                </div>
                <Link to={lessonPath(next.course, next.lesson)} className={`${darkButton} min-h-[60px] text-[22px]`}>
                  Next lesson
                </Link>
              </>
            ) : (
              <>
                <div>
                  <p className="text-base font-bold">{soonCount() ? "More lessons are coming soon" : "You finished every lesson"}</p>
                  <h2 className="mt-1 text-[30px] leading-[1.1] font-bold">Put it to work</h2>
                </div>
                <Link to="/tools/prompt-maker" className={`${darkButton} min-h-[60px] text-[22px]`}>
                  Make a study prompt
                </Link>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
