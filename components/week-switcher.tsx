"use client";

import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface WeekSwitcherProps {
  weekRange: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  isCurrentWeek: boolean;
}

export function WeekSwitcher({
  weekRange,
  onPrev,
  onNext,
  onToday,
  isCurrentWeek,
}: WeekSwitcherProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        onClick={onPrev}
        className="p-2 rounded-xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[180px] text-center">
        {weekRange}
      </span>

      <button
        onClick={onNext}
        className="p-2 rounded-xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <button
        onClick={onToday}
        disabled={isCurrentWeek}
        className={cn(
          "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors",
          isCurrentWeek
            ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
            : "border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50"
        )}
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Today
      </button>
    </div>
  );
}
