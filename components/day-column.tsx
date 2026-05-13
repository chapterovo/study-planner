"use client";

import { Plus } from "lucide-react";
import { StudyTask, TaskStatus } from "@/lib/types";
import { TaskCard } from "./task-card";
import { EmptyState } from "./empty-state";
import { BookOpen } from "lucide-react";
import { WeekDay } from "@/lib/date";
import { cn } from "@/lib/utils";
import { format, isToday, parseISO } from "date-fns";

interface DayColumnProps {
  day: WeekDay;
  tasks: StudyTask[];
  onAddTask: (date: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export function DayColumn({
  day,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}: DayColumnProps) {
  const today = isToday(parseISO(day.date));

  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 shadow-sm flex flex-col",
        today && "ring-2 ring-blue-500/30"
      )}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800/60">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {day.weekday}
          </h3>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {format(parseISO(day.date), "MMM d")}
          </span>
          {today && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              Today
            </span>
          )}
        </div>
        <button
          onClick={() => onAddTask(day.date)}
          className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-blue-500 transition-colors"
          title="Add task"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 p-3 space-y-2 min-h-[120px]">
        {tasks.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No tasks"
            description="Click + to add a task."
          />
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </div>
  );
}
