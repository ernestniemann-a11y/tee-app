import type { Activity } from "../courses";
import type { LabResult } from "../LessonPage";
import { FactCheck } from "./FactCheck";
import { NextWord } from "./NextWord";
import { SpotTheAi } from "./SpotTheAi";
import { TrainSorter } from "./TrainSorter";

export interface LabProps<A extends Activity> {
  activity: A;
  /** Called with the result when the lab is done, or null if the student starts over. */
  onResult: (result: LabResult | null) => void;
}

/** To add a lab type: write its component, add its type in courses.ts, and list it here. */
export function ActivityView({ activity, onResult }: LabProps<Activity>) {
  switch (activity.type) {
    case "spotTheAi":
      return <SpotTheAi activity={activity} onResult={onResult} />;
    case "trainSorter":
      return <TrainSorter activity={activity} onResult={onResult} />;
    case "nextWord":
      return <NextWord activity={activity} onResult={onResult} />;
    case "factCheck":
      return <FactCheck activity={activity} onResult={onResult} />;
  }
}

