import { useState } from "react";
import { Navigate, useParams } from "react-router";
import { IdeaIcons } from "../../components/icons";
import { useCelebrate } from "../../components/Toast";
import { lampButton, PageTitle, panel, raised, SkyTag } from "../../components/ui";
import type { Reward } from "../../progress/progress";
import { XP } from "../../progress/rules";
import { progressActions, useProgress } from "../../progress/store";
import { ActivityView } from "./activities/ActivityView";
import { courseLessonKeys, courses, isLive, lessonKey, lessonNumber, lessonStatus, type Course, type LiveLesson } from "./courses";
import { LessonComplete } from "./LessonComplete";
import { LessonHeader } from "./LessonHeader";
import { VideoSlot } from "./VideoSlot";

export function LessonPage() {
  const { courseId, lessonId } = useParams();
  const progress = useProgress();
  const course = courses.find((c) => c.id === courseId);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  // Unknown, locked and coming-soon lessons all go back to the Learn page.
  if (!course || !lesson || !isLive(lesson) || lessonStatus(course, lesson, progress) === "locked") return <Navigate to="/learn" replace />;
  return <LessonPlayer key={lessonKey(course, lesson)} course={course} lesson={lesson} />;
}

export interface LabResult {
  score: number;
  summary: string;
}

function LessonPlayer({ course, lesson }: { course: Course; lesson: LiveLesson }) {
  const progress = useProgress();
  const celebrate = useCelebrate();
  const [result, setResult] = useState<LabResult | null>(null);
  const [watched, setWatched] = useState(false);
  const [finished, setFinished] = useState<{ reward: Reward; firstTime: boolean; result: LabResult } | null>(null);
  const number = lessonNumber(course, lesson);

  if (finished) return <LessonComplete course={course} lesson={lesson} number={number} {...finished} />;

  function finish() {
    if (!result) return;
    const key = lessonKey(course, lesson);
    const firstTime = !progress.lessonsDone.includes(key);
    const reward = progressActions.finishLesson(key, courseLessonKeys(course), result.score);
    celebrate(reward, { badges: false }); // badges get their own spot on the next screen
    setFinished({ reward, firstTime, result });
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <LessonHeader course={course} number={number} step={result ? 2 : watched || !lesson.video ? 1 : 0} />
      <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-[22px] px-6 pt-[22px] pb-8 md:px-8">
        <PageTitle tab={lesson.title} className="text-[46px] leading-[1.05] tracking-[-0.02em]">
          {lesson.title}
        </PageTitle>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <VideoSlot lesson={lesson} onWatched={() => setWatched(true)} />
          <section className={`${raised} flex flex-col gap-4 p-[22px]`}>
            <h2 className="text-xl font-bold text-sky">Key ideas</h2>
            {lesson.keyIdeas.map((idea, i) => {
              const Icon = IdeaIcons[i % IdeaIcons.length]!;
              return (
                <div key={idea.term} className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-sky-tint text-sky">
                    <Icon size={20} />
                  </span>
                  <p className="text-[17px] leading-normal">
                    <b>{idea.term}</b> {idea.text}
                  </p>
                </div>
              );
            })}
          </section>
        </div>
        <section aria-labelledby="lab" className={`${panel} flex flex-col gap-4 rounded-[18px] p-[22px]`}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <h2 id="lab" className="text-[28px] font-bold">
              Lab: {lesson.activity.title}
            </h2>
            <SkyTag>Up to {XP.labMax} XP</SkyTag>
            <p className="basis-full text-[17px] text-soft">{lesson.activity.intro}</p>
          </div>
          <ActivityView activity={lesson.activity} onResult={setResult} />
          {result && (
            <button type="button" onClick={finish} className={`${lampButton} min-h-[60px] self-start px-9 text-[22px]`}>
              Finish lesson
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
