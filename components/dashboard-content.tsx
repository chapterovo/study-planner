"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ListChecks,
  CheckCircle2,
  Clock,
  Circle,
  CalendarDays,
  ArrowRight,
  Loader2,
  Link as LinkIcon,
  Sparkles,
} from "lucide-react";
import { getTasks } from "@/lib/storage";
import { getCurrentWeekDates, getTodayString, isDateAfterToday, getWeekRange } from "@/lib/date";
import { StudyTask } from "@/lib/types";
import { PageHeader } from "./page-header";
import { StatsCard } from "./stats-card";
import { cn } from "@/lib/utils";

function getEncouragement(ratio: number): string {
  if (ratio === 0) return "Time to get started!";
  if (ratio < 0.3) return "Good start, keep going!";
  if (ratio < 0.6) return "Nice progress this week!";
  if (ratio < 1) return "Almost there, finish strong!";
  return "All done! Great work this week.";
}

export function DashboardContent() {
  const [tasks] = useState<StudyTask[]>(() => getTasks());

  const weekDates = getCurrentWeekDates();
  const today = getTodayString();
  const weekRange = getWeekRange(new Date());

  const weekTasks = tasks.filter((t) => weekDates.includes(t.date));
  const todayTasks = tasks.filter((t) => t.date === today);
  const upcomingTasks = weekTasks
    .filter((t) => isDateAfterToday(t.date) && t.status !== "done")
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const total = weekTasks.length;
  const done = weekTasks.filter((t) => t.status === "done").length;
  const doing = weekTasks.filter((t) => t.status === "doing").length;
  const todo = weekTasks.filter((t) => t.status === "todo").length;
  const ratio = total > 0 ? done / total : 0;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <PageHeader
          title="Welcome back"
          description={`Week of ${weekRange}`}
        />
        <Link
          href="/weekly"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors self-start"
        >
          Weekly Plan
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatsCard title="Total Tasks" value={total} icon={ListChecks} />
        <StatsCard title="Completed" value={done} icon={CheckCircle2} />
        <StatsCard title="In Progress" value={doing} icon={Clock} />
        <StatsCard title="To Do" value={todo} icon={Circle} />
        <StatsCard title="Today" value={todayTasks.length} icon={CalendarDays} />
      </div>

      <div className="rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 p-6 shadow-sm mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-gray-900 dark:text-gray-100">
            Weekly Progress
          </h2>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {Math.round(ratio * 100)}%
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden mb-3">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-500"
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gray-400" />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {done} of {total} tasks completed. {getEncouragement(ratio)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 p-6 shadow-sm">
          <h2 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
            Today&apos;s Tasks
          </h2>
          {todayTasks.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <CalendarDays className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No tasks scheduled for today.
              </p>
              <Link
                href="/weekly"
                className="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                Add tasks in Weekly Plan
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <TaskRow key={task.id} task={task} showDate={false} />
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 p-6 shadow-sm">
          <h2 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
            Upcoming Tasks
          </h2>
          {upcomingTasks.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No upcoming tasks this week.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingTasks.map((task) => (
                <TaskRow key={task.id} task={task} showDate />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TaskRow({ task, showDate }: { task: StudyTask; showDate: boolean }) {
  const isDone = task.status === "done";

  const statusIcon = {
    todo: <Circle className="w-4 h-4 text-gray-400" />,
    doing: <Loader2 className="w-4 h-4 text-blue-500" />,
    done: <CheckCircle2 className="w-4 h-4 text-green-500" />,
  };

  const priorityDot: Record<string, string> = {
    high: "bg-red-400",
    medium: "bg-amber-400",
    low: "bg-blue-300",
  };

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800/60",
        isDone && "opacity-60"
      )}
    >
      {statusIcon[task.status]}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm text-gray-900 dark:text-gray-100 truncate",
            isDone && "line-through text-gray-500 dark:text-gray-400"
          )}
        >
          {task.title}
        </p>
        {showDate && (
          <p className="text-xs text-gray-400 dark:text-gray-500">{task.date}</p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {task.links.length > 0 && (
          <span className="flex items-center gap-0.5 text-xs text-gray-400">
            <LinkIcon className="w-3 h-3" />
            {task.links.length}
          </span>
        )}
        <span className={cn("w-2 h-2 rounded-full", priorityDot[task.priority])} />
      </div>
    </div>
  );
}
