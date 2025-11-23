import { useEffect, useMemo, useState } from "react";
import { learningTemplates, defaultEntries } from "./data";
import type { EnergyLevel, LearningEntry, WeeklySeriesPoint } from "./types";
import { LearningLogPanel } from "./components/LearningLogPanel";
import type { LearningLogFormData } from "./components/LearningLogPanel";
import { CreatePlan } from "./components/CreatePlan";
import { DailyTaskList } from "./components/DailyTaskList";
import { MonthlyTaskCalendar } from "./components/MonthlyTaskCalendar";
import { useDailyTasks, formatDateKey } from "./hooks/useDailyTasks";

const STORAGE_KEY = "learning-memo.entries";
const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
const energyLabels: Record<EnergyLevel, string> = {
  deep: "Deep Dive",
  flow: "Flow Session",
  light: "Light Note",
};
const CUSTOM_TEMPLATE_ID = "custom";

const viewTabs = [
  {
    id: "log",
    label: "学習ログ",
    description: "今日の気づきやアウトプットを記録",
  },
  {
    id: "plan",
    label: "デイリープラン",
    description: "学習ルールと日次タスクを集中管理",
  },
  {
    id: "calendar",
    label: "カレンダー",
    description: "月間の達成状況を俯瞰して振り返る",
  },
] as const;

type ViewTabId = (typeof viewTabs)[number]["id"];

const createInitialFormState = (): LearningLogFormData => ({
  title: "",
  detail: "",
  duration: 45,
  energy: "deep",
});

const isToday = (value: string) => {
  const date = new Date(value);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
};

const formatLogTimestamp = (value: string) => {
  const date = new Date(value);
  return date.toLocaleString("ja-JP", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getWeeklySeries = (entries: LearningEntry[]): WeeklySeriesPoint[] => {
  const today = new Date();
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  return Array.from({ length: 7 }, (_, index) => {
    const target = new Date(todayMidnight);
    target.setDate(todayMidnight.getDate() - (6 - index));

    const minutes = entries.reduce((sum, entry) => {
      const date = new Date(entry.createdAt);
      const isSameDay =
        date.getFullYear() === target.getFullYear() &&
        date.getMonth() === target.getMonth() &&
        date.getDate() === target.getDate();
      return isSameDay ? sum + entry.duration : sum;
    }, 0);

    return {
      label: `${target.getMonth() + 1}/${target.getDate()}`,
      day: dayNames[target.getDay()],
      minutes,
      isToday:
        target.getFullYear() === todayMidnight.getFullYear() &&
        target.getMonth() === todayMidnight.getMonth() &&
        target.getDate() === todayMidnight.getDate(),
    };
  });
};

const formatDailyDate = (value: string) => {
  const [year, month, day] = value.split("-");
  const date = new Date(`${value}T00:00:00`);
  const weekday = dayNames[date.getDay()];
  return `${year}/${month}/${day} (${weekday})`;
};

function App() {
  const [entries, setEntries] = useState<LearningEntry[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [formData, setFormData] = useState<LearningLogFormData>(
    createInitialFormState
  );
  const [selectedTemplateId, setSelectedTemplateId] =
    useState(CUSTOM_TEMPLATE_ID);
  const [activeView, setActiveView] = useState<ViewTabId>("log");
  const [calendarCursor, setCalendarCursor] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    formatDateKey(new Date())
  );
  const {
    plans,
    tasks,
    addPlan,
    deletePlan,
    toggleTask,
    todayKey,
    streakCount,
    allTasksCompleted,
    completedCount,
    getMonthlyCalendar,
    getTasksForDate,
  } = useDailyTasks();

  useEffect(() => {
    if (typeof window === "undefined") {
      setEntries(defaultEntries);
      setInitialized(true);
      return;
    }

    let nextEntries = defaultEntries;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        nextEntries = JSON.parse(stored);
      }
    } catch (error) {
      console.error("Failed to load entries from localStorage", error);
    } finally {
      setEntries(nextEntries);
      setInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!initialized || typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries, initialized]);

  const handleEntrySubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const hasContent =
      formData.title.trim().length > 0 || formData.detail.trim().length > 0;
    if (!hasContent) return;

    const newEntry: LearningEntry = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
      title: formData.title.trim() || "無題メモ",
      detail:
        formData.detail.trim() || "あとで振り返りを追記する予定のメモです。",
      duration: formData.duration,
      energy: formData.energy,
      createdAt: new Date().toISOString(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    setFormData(createInitialFormState());
    setSelectedTemplateId(CUSTOM_TEMPLATE_ID);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleFormChange = (value: Partial<LearningLogFormData>) => {
    if (selectedTemplateId !== CUSTOM_TEMPLATE_ID) {
      setSelectedTemplateId(CUSTOM_TEMPLATE_ID);
    }
    setFormData((prev) => ({ ...prev, ...value }));
  };

  const handleTemplateSelect = (templateId: string) => {
    if (templateId === CUSTOM_TEMPLATE_ID) {
      setSelectedTemplateId(CUSTOM_TEMPLATE_ID);
      setFormData(createInitialFormState());
      return;
    }

    const template = learningTemplates.find((item) => item.id === templateId);
    if (!template) return;

    setSelectedTemplateId(templateId);
    setFormData({
      title: template.title,
      detail: template.detail,
      duration: template.duration,
      energy: template.energy,
    });
  };

  const todayMinutes = entries.reduce(
    (sum, entry) => (isToday(entry.createdAt) ? sum + entry.duration : sum),
    0
  );

  const orderedEntries = [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const isFormActive =
    formData.title.trim().length > 0 || formData.detail.trim().length > 0;

  const weeklySeries = getWeeklySeries(entries);
  const weeklyTotal = weeklySeries.reduce((sum, day) => sum + day.minutes, 0);
  const todayTaskLabel = formatDailyDate(todayKey);
  const currentView = useMemo(
    () => viewTabs.find((tab) => tab.id === activeView) ?? viewTabs[0],
    [activeView]
  );
  const calendarDays = useMemo(
    () =>
      getMonthlyCalendar(
        calendarCursor.getFullYear(),
        calendarCursor.getMonth()
      ),
    [calendarCursor, getMonthlyCalendar]
  );
  const selectedTasks = useMemo(
    () => getTasksForDate(selectedDateKey),
    [getTasksForDate, selectedDateKey]
  );
  const monthLabel = calendarCursor.toLocaleString("ja-JP", {
    year: "numeric",
    month: "long",
  });

  const handleChangeMonth = (direction: "prev" | "next") => {
    setCalendarCursor((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() + (direction === "next" ? 1 : -1));
      return next;
    });
  };

  const handleSelectCalendarDate = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    const target = new Date(`${dateKey}T00:00:00`);
    if (
      target.getFullYear() !== calendarCursor.getFullYear() ||
      target.getMonth() !== calendarCursor.getMonth()
    ) {
      setCalendarCursor(new Date(target.getFullYear(), target.getMonth(), 1));
    }
  };

  useEffect(() => {
    const selectedDate = new Date(`${selectedDateKey}T00:00:00`);
    if (
      selectedDate.getFullYear() !== calendarCursor.getFullYear() ||
      selectedDate.getMonth() !== calendarCursor.getMonth()
    ) {
      setSelectedDateKey(formatDateKey(calendarCursor));
    }
  }, [calendarCursor, selectedDateKey]);

  return (
    <div className="mx-auto max-w-[1100px] px-6 pb-16 pt-8 text-slate-100 sm:px-8">
      <main className="space-y-8">
        <section className="rounded-[26px] border border-white/10 bg-slate-900/70 p-6 shadow-[0_12px_30px_rgba(5,5,15,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                Control Center
              </p>
              <h1 className="text-2xl font-semibold text-white">
                学習ログとプランを切り替えて管理
              </h1>
              <p className="text-sm text-white/70">{currentView.description}</p>
            </div>
            <div className="flex gap-3">
              {viewTabs.map((tab) => {
                const isActive = tab.id === activeView;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "border-cyan-300/80 bg-cyan-400/10 text-white shadow-inner shadow-cyan-900/40"
                        : "border-white/15 bg-white/5 text-white/70 hover:border-cyan-200/50 hover:text-white"
                    }`}
                    onClick={() => setActiveView(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {activeView === "log" && (
          <LearningLogPanel
            todayMinutes={todayMinutes}
            entries={entries}
            formData={formData}
            onFormChange={handleFormChange}
            templates={learningTemplates}
            selectedTemplateId={selectedTemplateId}
            templateCustomId={CUSTOM_TEMPLATE_ID}
            onTemplateSelect={handleTemplateSelect}
            onSubmit={handleEntrySubmit}
            onDelete={handleDelete}
            orderedEntries={orderedEntries}
            isFormActive={isFormActive}
            weeklySeries={weeklySeries}
            weeklyTotal={weeklyTotal}
            energyLabels={energyLabels}
            formatTimestamp={formatLogTimestamp}
          />
        )}

        {activeView === "plan" && (
          <section className="space-y-8">
            <div className="grid gap-6 lg:grid-cols-2">
              <CreatePlan
                plans={plans}
                onCreate={addPlan}
                onDelete={deletePlan}
              />
              <DailyTaskList
                tasks={tasks}
                onToggle={toggleTask}
                streakCount={streakCount}
                allCompleted={allTasksCompleted}
                completedCount={completedCount}
                dateLabel={todayTaskLabel}
              />
            </div>
          </section>
        )}

        {activeView === "calendar" && (
          <MonthlyTaskCalendar
            monthLabel={monthLabel}
            onPrevMonth={() => handleChangeMonth("prev")}
            onNextMonth={() => handleChangeMonth("next")}
            days={calendarDays}
            selectedDateKey={selectedDateKey}
            onSelectDate={handleSelectCalendarDate}
            selectedTasks={selectedTasks}
            formatDateLabel={formatDailyDate}
          />
        )}
      </main>
    </div>
  );
}

export default App;
