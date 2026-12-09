import { Link } from "react-router";
import { CloseIcon } from "../../components/icons";
import { useProgress } from "../../progress/store";
import { moduleNumber, totalLessons, type Course } from "./courses";

const STEPS = ["Watch", "Lab", "Done"];

/** Focus mode: no main nav, just a way out, where you are, and your XP. `number` counts across all modules. */
export function LessonHeader({ course, number, step }: { course: Course; number: number; step: 0 | 1 | 2 }) {
  const { xp } = useProgress();
  return (
    <header className="border-b border-line bg-panel shadow-bar">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3 md:px-8">
        <Link to={`/learn/${course.id}`} aria-label="Leave lesson" className="-ml-2.5 flex size-12 items-center justify-center rounded-xl hover:bg-raised">
          <CloseIcon size={26} />
        </Link>
        <p className="flex-[1_1_260px] text-[17px] text-soft">
          Module {moduleNumber(course)}: {course.title} <span aria-hidden>/</span> Lesson {number} of {totalLessons()}
        </p>
        <ol aria-label="Lesson steps" className="flex items-center gap-2.5 text-base font-bold">
          {STEPS.map((label, i) => (
            <li key={label} className="flex items-center gap-2.5" aria-current={i === step ? "step" : undefined}>
              {i > 0 && <span aria-hidden className={`h-0.5 w-9 ${i <= step ? "bg-sky" : "bg-line-strong"}`} />}
              <span className={`flex items-center gap-2 ${i > step ? "text-soft" : ""}`}>
                <span
                  aria-hidden
                  className={`flex size-7 items-center justify-center rounded-full border-2 ${i < step ? "border-sky bg-sky text-ground" : i === step ? "border-sky text-sky" : "border-edge"}`}
                >
                  {i + 1}
                </span>
                {label}
              </span>
            </li>
          ))}
        </ol>
        <span className="text-[17px] font-bold text-sky" data-testid="xp">
          {xp} XP
        </span>
      </div>
    </header>
  );
}
