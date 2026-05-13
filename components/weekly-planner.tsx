"use client";

import { useState, useCallback } from "react";
import { StudyTask, TaskStatus } from "@/lib/types";
import { getTasks, saveTasks } from "@/lib/storage";
import {
  getWeekDays,
  getWeekRange,
  getNextWeek,
  getPrevWeek,
  getThisWeekStart,
  formatDate,
} from "@/lib/date";
import { WeekSwitcher } from "./week-switcher";
import { DayColumn } from "./day-column";
import { TaskEditorDialog } from "./task-editor-dialog";
import { PageHeader } from "./page-header";

export function WeeklyPlanner() {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(getThisWeekStart);
  const [tasks, setTasks] = useState<StudyTask[]>(() => getTasks());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [defaultDate, setDefaultDate] = useState<string>("");

  const weekDays = getWeekDays(currentWeekStart);
  const weekRange = getWeekRange(currentWeekStart);
  const isCurrentWeek =
    formatDate(currentWeekStart) === formatDate(getThisWeekStart());

  const tasksForDay = useCallback(
    (date: string) => tasks.filter((t) => t.date === date),
    [tasks]
  );

  function handlePrev() {
    setCurrentWeekStart((d) => getPrevWeek(d));
  }

  function handleNext() {
    setCurrentWeekStart((d) => getNextWeek(d));
  }

  function handleToday() {
    setCurrentWeekStart(getThisWeekStart());
  }

  function handleAddTask(date: string) {
    setEditingTask(null);
    setDefaultDate(date);
    setDialogOpen(true);
  }

  function handleEditTask(task: StudyTask) {
    setEditingTask(task);
    setDefaultDate(task.date);
    setDialogOpen(true);
  }

  function handleDeleteTask(taskId: string) {
    const updated = tasks.filter((t) => t.id !== taskId);
    setTasks(updated);
    saveTasks(updated);
  }

  function handleStatusChange(taskId: string, status: TaskStatus) {
    const updated = tasks.map((t) =>
      t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString() } : t
    );
    setTasks(updated);
    saveTasks(updated);
  }

  function handleSaveTask(task: StudyTask) {
    const exists = tasks.some((t) => t.id === task.id);
    let updated: StudyTask[];
    if (exists) {
      updated = tasks.map((t) => (t.id === task.id ? task : t));
    } else {
      updated = [...tasks, task];
    }
    setTasks(updated);
    saveTasks(updated);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <PageHeader
          title="Weekly Plan"
          description="Plan and track your learning tasks for each day."
        />
        <WeekSwitcher
          weekRange={weekRange}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          isCurrentWeek={isCurrentWeek}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {weekDays.map((day) => (
          <DayColumn
            key={day.date}
            day={day}
            tasks={tasksForDay(day.date)}
            onAddTask={handleAddTask}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>

      <TaskEditorDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveTask}
        task={editingTask}
        defaultDate={defaultDate}
      />
    </div>
  );
}
