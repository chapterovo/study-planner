"use client";

import { useState, FormEvent } from "react";
import { X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { StudyTask, StudyLink, TaskStatus, TaskPriority } from "@/lib/types";
import { LinkEditor } from "./link-editor";

interface TaskEditorDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (task: StudyTask) => void;
  task?: StudyTask | null;
  defaultDate?: string;
}

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "doing", label: "Doing" },
  { value: "done", label: "Done" },
];

const priorityOptions: { value: TaskPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

function TaskEditorForm({
  task,
  defaultDate,
  onClose,
  onSave,
}: {
  task?: StudyTask | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (task: StudyTask) => void;
}) {
  const isEditing = !!task;
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [date, setDate] = useState(task?.date || defaultDate || "");
  const [status, setStatus] = useState<TaskStatus>(task?.status || "todo");
  const [priority, setPriority] = useState<TaskPriority>(task?.priority || "medium");
  const [links, setLinks] = useState<StudyLink[]>(task?.links || []);
  const [error, setError] = useState("");

  function isValidUrl(str: string): boolean {
    try {
      new URL(str);
      return true;
    } catch {
      return false;
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!date) {
      setError("Date is required.");
      return;
    }

    for (const link of links) {
      if (link.url && !isValidUrl(link.url)) {
        setError(`Invalid URL: ${link.url}`);
        return;
      }
    }

    const validLinks = links.filter((l) => l.url.trim() !== "");

    const now = new Date().toISOString();
    const saved: StudyTask = {
      id: task?.id || uuidv4(),
      title: title.trim(),
      description: description.trim() || undefined,
      date,
      status,
      priority,
      links: validLinks,
      createdAt: task?.createdAt || now,
      updatedAt: now,
    };

    onSave(saved);
    onClose();
  }

  return (
    <>
      <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900 rounded-t-2xl">
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          {isEditing ? "Edit Task" : "New Task"}
        </h2>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What do you want to learn?"
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details..."
            rows={3}
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            >
              {statusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            >
              {priorityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <LinkEditor links={links} onChange={setLinks} />

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            {isEditing ? "Save Changes" : "Add Task"}
          </button>
        </div>
      </form>
    </>
  );
}

export function TaskEditorDialog({
  open,
  onClose,
  onSave,
  task,
  defaultDate,
}: TaskEditorDialogProps) {
  if (!open) return null;

  const key = task?.id || defaultDate || "new";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900 shadow-xl">
        <TaskEditorForm
          key={key}
          task={task}
          defaultDate={defaultDate}
          onClose={onClose}
          onSave={onSave}
        />
      </div>
    </div>
  );
}
