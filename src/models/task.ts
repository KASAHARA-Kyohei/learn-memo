export interface StudyPlan {
  id: string;
  title: string;
  amount: number;
  unit: string;
  note: string;
  createdAt: string; // ISO string
}

export type StudyPlanInput = {
  title: string;
  amount: number;
  unit: string;
  note: string;
};

export interface DailyTask {
  id: string;
  date: string;
  title: string;
  completed: boolean;
  planId: string;
  note?: string;
}

export type TaskCompletionMap = Record<string, Record<string, boolean>>;

export interface MonthlyCalendarDay {
  dateKey: string;
  dayLabel: number;
  isCurrentMonth: boolean;
  totalTasks: number;
  completedTasks: number;
  isFuture: boolean;
}

export const defaultStudyPlans: StudyPlan[] = [
  {
    id: "if-no-exist-plan",
    title: "英語リスニング",
    amount: 10,
    unit: "分",
    note: "TOEIC公式問題集",
    createdAt: new Date().toISOString(),
  },
];
