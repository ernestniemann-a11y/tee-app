import { Link, Navigate, useParams } from "react-router";
import { CheckIcon, LockIcon } from "../../components/icons";
import { darkButton, lit, PageTitle, panel, raised, Ring, Tag } from "../../components/ui";
import type { Progress } from "../../progress/progress";
import { labXp, XP } from "../../progress/rules";
import { useProgress } from "../../progress/store";
import { courseMinutes, courses, doneCount, lessonKey, lessonPath, lessonStatus, type Course } from "./courses";
import { VideoThumb } from "./VideoSlot";

export function LearnPage() {
  const { courseId } = useParams();
  const progress = useProgress();
  // With a single course, skip the list: it would only be an extra tap.
  const course = courseId ? courses.find((c) => c.id === courseId) : courses.length === 1 ? courses[0] : undefined;
  if (course) return <CoursePage course={course} progress={progress} />;
  if (courseId) return <Navigate to="/learn" replace />;
  return <CourseList progress={progress} />;
}

function CourseHeader({ course, progress, title }: { course: Course; progress: Progress; title: "h1" | "link" }) {
  const done = doneCount(course, progress);
  const total = course.lessons.length;
  return (
    <>
      <Ring value={done} max={total} size={64} stroke={8} label={`${done} of ${total} lessons done`}>
        <span className="text-[17px] font-bold">
          {done}/{total}
        </span>
      </Ring>
      <div className="flex-[1_1_300px]">
        {title === "h1" ? <PageTitle tab="Learn">{course.title}</PageTitle> : <span className="text-[28px] font-bold">{course.title}</span>}
        <p className="mt-1 text-[17px] text-soft">{course.summary}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Tag className="bg-panel">{total} lessons</Tag>
        <Tag className="bg-panel">About {courseMinutes(course)} min</Tag>
        <Tag className="bg-panel">Video and lab in each</Tag>
      </div>
    </>
  );
}

function CourseList({ progress }: { progress: Progress }) {
  return (
    <main className="flex flex-1 flex-col gap-4 px-6 pt-5 pb-6 md:px-8">
      <PageTitle tab="Learn">Pick a course</PageTitle>
      {courses.map((c) => (
        <Link key={c.id} to={`/learn/${c.id}`} className={`${raised} flex flex-wrap items-center gap-x-6 gap-y-3 px-[22px] py-4 hover:border-edge`}>
          <CourseHeader course={c} progress={progress} title="link" />
        </Link>
      ))}
    </main>
  );
}

function CoursePage({ course, progress }: { course: Course; progress: Progress }) {
  return (
    <main className="flex flex-1 flex-col gap-4 px-6 pt-5 pb-6 md:px-8">
      <section className={`${raised} flex flex-wrap items-center gap-x-6 gap-y-3 px-[22px] py-4`}>
        <CourseHeader course={course} progress={progress} title="h1" />
      </section>
      <ol className="grid flex-1 gap-4 md:grid-cols-2">
        {course.lessons.map((lesson, i) => {
          const status = lessonStatus(course, lesson, progress);
          const n = i + 1;
          const lab = `Lab: ${lesson.activity.title}`;
          if (status === "done") {
            const best = progress.scores[lessonKey(course, lesson)];
            return (
              <li key={lesson.id}>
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
              <li key={lesson.id}>
                <Link to={lessonPath(course, lesson)} className={`${lit} flex h-full gap-4 p-3.5`}>
                  <VideoThumb minutes={lesson.minutes} poster={lesson.video?.poster} state="play" className="min-h-[130px] w-[180px] shrink-0" />
                  <span className="flex flex-col gap-1.5 py-1">
                    <span className="text-[15px] font-bold">Lesson {n}, up next</span>
                    <span className="text-[23px] font-bold">{lesson.title}</span>
                    <span className="text-[15px]">{lab}</span>
                    <span className={`${darkButton} mt-auto min-h-12 self-start px-6 text-lg`}>{n === 1 && !progress.lessonsDone.length ? "Start" : "Continue"}</span>
                  </span>
                </Link>
              </li>
            );
          return (
            <li key={lesson.id} className="flex h-full gap-4 rounded-2xl border-2 border-dashed border-edge p-3.5 text-soft">
              <span className="flex w-[180px] shrink-0 items-center justify-center rounded-xl bg-panel">
                <LockIcon size={34} aria-label="Locked" />
              </span>
              <span className="flex flex-col gap-1.5 py-1">
                <span className="text-[15px] font-bold">Lesson {n}, locked</span>
                <span className="text-[23px] font-bold text-white">{lesson.title}</span>
                <span className="text-[15px]">{lab}</span>
                <span className="mt-auto text-[15px]">Finish lesson {n - 1} to unlock</span>
              </span>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
