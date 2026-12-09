import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router";
import { CheckIcon, LockIcon } from "../../components/icons";
import { darkButton, lit, PageTitle, panel, raised, Ring, Tag } from "../../components/ui";
import type { Progress } from "../../progress/progress";
import { labXp, XP } from "../../progress/rules";
import { useProgress } from "../../progress/store";
import { courseMinutes, courses, doneCount, isLive, lessonKey, lessonNumber, lessonPath, lessonStatus, moduleNumber, nextLesson, soonCount, totalLessons, type Course, type Lesson } from "./courses";
import { VideoThumb } from "./VideoSlot";

/** All modules on one page. `/learn/:courseId` opens the same page at that module. */
export function LearnPage() {
  const { courseId } = useParams();
  const progress = useProgress();
  const course = courses.find((c) => c.id === courseId);
  useEffect(() => {
    if (course) document.getElementById(`module-${course.id}`)?.scrollIntoView({ block: "start" });
  }, [course]);
  if (courseId && !course) return <Navigate to="/learn" replace />;
  const caughtUp = !nextLesson(progress) && soonCount() > 0;
  return (
    <main className="flex flex-1 flex-col gap-5 px-6 pt-5 pb-6 md:px-8">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <PageTitle tab="Learn">Learn about AI</PageTitle>
        <p className="text-[17px] text-soft">
          {courses.length} modules, {totalLessons()} lessons. New lessons are added as they're ready.
        </p>
      </div>
      {caughtUp && (
        <section className={`${panel} flex flex-wrap items-center gap-x-6 gap-y-3 px-[22px] py-4`}>
          <span className="flex-[1_1_300px]">
            <span className="block text-[22px] font-bold">More lessons are coming soon</span>
            <span className="text-[17px] text-soft">You finished every lesson that's out so far. Come back to see what's new.</span>
          </span>
          <Link to="/tools/prompt-maker" className={`${darkButton} min-h-12 px-6 text-lg`}>
            Make a study prompt
          </Link>
        </section>
      )}
      {courses.map((c) => (
        <ModuleSection key={c.id} course={c} progress={progress} />
      ))}
    </main>
  );
}

function ModuleSection({ course, progress }: { course: Course; progress: Progress }) {
  const done = doneCount(course, progress);
  const total = course.lessons.length;
  const ready = course.lessons.filter(isLive).length;
  const soon = total - ready;
  const n = moduleNumber(course);
  return (
    <section id={`module-${course.id}`} aria-labelledby={`module-${course.id}-title`} className="flex scroll-mt-4 flex-col gap-4">
      <div className={`${raised} flex flex-wrap items-center gap-x-6 gap-y-3 px-[22px] py-4`}>
        <Ring value={done} max={total} size={64} stroke={8} label={`${done} of ${total} lessons done`}>
          <span className="text-[17px] font-bold">
            {done}/{total}
          </span>
        </Ring>
        <div className="flex-[1_1_300px]">
          <p className="text-[15px] font-bold text-sky">Module {n}</p>
          <h2 id={`module-${course.id}-title`} className="text-[28px] leading-[1.15] font-bold">
            {course.title}
          </h2>
          <p className="mt-1 text-[17px] text-soft">{course.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tag className="bg-panel">{total} lessons</Tag>
          {ready > 0 && <Tag className="bg-panel">About {courseMinutes(course)} min so far</Tag>}
          {soon > 0 && <Tag className="bg-panel">{soon === total ? "Coming soon" : `${soon} coming soon`}</Tag>}
        </div>
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {course.lessons.map((lesson) => (
          <LessonCard key={lesson.id} course={course} lesson={lesson} progress={progress} />
        ))}
      </ol>
    </section>
  );
}

function LessonCard({ course, lesson, progress }: { course: Course; lesson: Lesson; progress: Progress }) {
  const status = lessonStatus(course, lesson, progress);
  const n = lessonNumber(course, lesson);
  if (!isLive(lesson))
    return (
      <li className="flex h-full flex-col gap-1.5 rounded-2xl border-2 border-dashed border-line-strong px-5 py-3.5 text-soft">
        <span className="flex flex-wrap items-center gap-2.5">
          <span className="text-[15px] font-bold">Lesson {n}</span>
          <Tag className="bg-panel font-bold text-white">Coming soon</Tag>
        </span>
        <span className="text-[21px] leading-tight font-bold text-white">{lesson.title}</span>
        <span className="text-[15px]">{lesson.objective}</span>
      </li>
    );
  const lab = `Lab: ${lesson.activity.title}`;
  if (status === "done") {
    const best = progress.scores[lessonKey(course, lesson)];
    return (
      <li>
        <Link to={lessonPath(course, lesson)} className={`${panel} flex h-full gap-4 p-3.5 hover:border-edge`}>
          <span className="relative flex w-[180px] shrink-0 items-center justify-center rounded-xl bg-ground text-sky">
            <CheckIcon size={40} aria-label="Done" />
          </span>
          <span className="flex flex-col gap-1.5 py-1">
            <span className="text-[15px] font-bold text-sky">Lesson {n}, done</span>
            <span className="text-[23px] font-bold">{lesson.title}</span>
            <span className="text-[15px] text-soft">{lab}</span>
            <span className="mt-auto text-[15px] text-soft">
              {best !== undefined ? `Lab score ${labXp(best)} of ${XP.labMax}. ` : ""}Play again
            </span>
          </span>
        </Link>
      </li>
    );
  }
  if (status === "current")
    return (
      <li>
        <Link to={lessonPath(course, lesson)} className={`${lit} flex h-full gap-4 p-3.5`}>
          <VideoThumb minutes={lesson.minutes} poster={lesson.video?.poster} state="play" className="min-h-[130px] w-[180px] shrink-0" />
          <span className="flex flex-col gap-1.5 py-1">
            <span className="text-[15px] font-bold">Lesson {n}, up next</span>
            <span className="text-[23px] font-bold">{lesson.title}</span>
            <span className="text-[15px]">{lab}</span>
            <span className={`${darkButton} mt-auto min-h-12 self-start px-6 text-lg`}>{progress.lessonsDone.length ? "Continue" : "Start"}</span>
          </span>
        </Link>
      </li>
    );
  const current = nextLesson(progress);
  return (
    <li className="flex h-full gap-4 rounded-2xl border-2 border-dashed border-edge p-3.5 text-soft">
      <span className="flex w-[180px] shrink-0 items-center justify-center rounded-xl bg-panel">
        <LockIcon size={34} aria-label="Locked" />
      </span>
      <span className="flex flex-col gap-1.5 py-1">
        <span className="text-[15px] font-bold">Lesson {n}, locked</span>
        <span className="text-[23px] font-bold text-white">{lesson.title}</span>
        <span className="text-[15px]">{lab}</span>
        {current && <span className="mt-auto text-[15px]">Finish lesson {current.number} to unlock</span>}
      </span>
    </li>
  );
}
