"use client";

import {
  CheckCircle2,
  Circle,
  Loader2,
  Pencil,
  Trash2,
  Link as LinkIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StudyTask, TaskStatus } from "@/lib/types";

interface TaskCardProps {
  task: StudyTask;
  onEdit: (task: StudyTask) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

const statusConfig: Record<TaskStatus, { icon: typeof Circle; label: string }> = {
  todo: { icon: Circle, label: "To Do" },
  doing: { icon: Loader2, label: "Doing" },
  done: { icon: CheckCircle2, label: "Done" },
};

const statusCycle: TaskStatus[] = ["todo", "doing", "done"];

const priorityColors: Record<string, string> = {
  high: "border-l-red-400 dark:border-l-red-500",
  medium: "border-l-amber-400 dark:border-l-amber-500",
  low: "border-l-blue-300 dark:border-l-blue-600",
};

export function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const isDone = task.status === "done";
  const StatusIcon = statusConfig[task.status].icon;

  function cycleStatus() {
    const currentIndex = statusCycle.indexOf(task.status);
    const nextStatus = statusCycle[(currentIndex + 1) % statusCycle.length];
    onStatusChange(task.id, nextStatus);
  }

  return (
    <div
      className={cn(
        "group rounded-xl border border-gray-200/60 dark:border-gray-800/60 border-l-[3px] bg-white dark:bg-gray-900/50 p-3 shadow-sm transition-all hover:shadow-md",
        priorityColors[task.priority],
        isDone && "opacity-60"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          onClick={cycleStatus}
          className="mt-0.5 shrink-0 text-gray-400 hover:text-blue-500 transition-colors"
          title={`Status: ${statusConfig[task.status].label}`}
        >
          <StatusIcon className={cn("w-4 h-4", isDone && "text-green-500")} />
        </button>

        <div className="flex-1 min-w-0">
          <p
            className={cn(
              "text-sm font-medium text-gray-900 dark:text-gray-100 truncate",
              isDone && "line-through text-gray-500 dark:text-gray-400"
            )}
          >
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
              {task.description}
            </p>
          )}
          {task.links.length > 0 && (
            <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-400 dark:text-gray-500">
              <LinkIcon className="w-3 h-3" />
              <span>{task.links.length} link{task.links.length > 1 ? "s" : ""}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-500"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
