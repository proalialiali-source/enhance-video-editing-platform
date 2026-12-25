import { COURSES_DATA, lessonsOf, type Course, type Lesson } from "../data/courses";

export interface LessonProgress {
  lastByApp: Record<string, string>;
  completed: Set<string>;
}

/** المصدر الوحيد للدرس النشط: آخر درس فتحته ← أول درس غير مكتمل ← أول درس */
export function getActiveOrNextLesson(course: Course, progress: LessonProgress): Lesson {
  const lessons = lessonsOf(course);
  return (
    lessons.find((l) => l.id === progress.lastByApp[course.id]) ??
    lessons.find((l) => !progress.completed.has(l.id)) ??
    lessons[0]
  );
}

export const ALL_LESSONS = COURSES_DATA.flatMap((course) => lessonsOf(course).map((lesson) => ({ course, lesson })));

/** "mm:ss" أو "h:mm:ss" إلى دقائق */
export const minutesOf = (duration: string) => duration.split(":").reduce((t, p) => t * 60 + Number(p), 0) / 60;
