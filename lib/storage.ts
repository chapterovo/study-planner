import { StudyTask } from "./types";

const STORAGE_KEY = "study-planner-tasks";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getTasks(): StudyTask[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StudyTask[];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: StudyTask[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function addTask(task: StudyTask): StudyTask[] {
  const tasks = getTasks();
  tasks.push(task);
  saveTasks(tasks);
  return tasks;
}

export function updateTask(
  taskId: string,
  updates: Partial<Omit<StudyTask, "id" | "createdAt">>
): StudyTask[] {
  const tasks = getTasks();
  const index = tasks.findIndex((t) => t.id === taskId);
  if (index !== -1) {
    tasks[index] = {
      ...tasks[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
  }
  saveTasks(tasks);
  return tasks;
}

export function deleteTask(taskId: string): StudyTask[] {
  const tasks = getTasks().filter((t) => t.id !== taskId);
  saveTasks(tasks);
  return tasks;
}
