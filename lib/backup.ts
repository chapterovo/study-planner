import type { BackupData, StudyTask } from "./types";

const TASKS_KEY = "study-planner-tasks";
const CHAT_KEY = "study-planner-chat-current";
const BACKUP_VERSION = "1.0.0";

const REQUIRED_TASK_FIELDS = [
  "id",
  "title",
  "date",
  "status",
  "priority",
  "links",
  "createdAt",
  "updatedAt",
] as const;

export function exportBackup(): void {
  const tasksRaw = localStorage.getItem(TASKS_KEY);
  const tasks: StudyTask[] = tasksRaw ? JSON.parse(tasksRaw) : [];

  const chatRaw = localStorage.getItem(CHAT_KEY);
  const chatCurrent = chatRaw ? JSON.parse(chatRaw) : undefined;

  const backup: BackupData = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    tasks,
    ...(chatCurrent !== undefined && { chatCurrent }),
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `study-planner-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  data?: BackupData;
}

export function validateBackupData(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== "object") {
    return { valid: false, error: "Invalid file: not a JSON object." };
  }

  const obj = raw as Record<string, unknown>;

  if (!obj.version || typeof obj.version !== "string") {
    return { valid: false, error: "Missing or invalid 'version' field." };
  }

  if (!Array.isArray(obj.tasks)) {
    return { valid: false, error: "'tasks' must be an array." };
  }

  for (let i = 0; i < obj.tasks.length; i++) {
    const task = obj.tasks[i];
    if (!task || typeof task !== "object") {
      return { valid: false, error: `Task at index ${i} is not an object.` };
    }
    for (const field of REQUIRED_TASK_FIELDS) {
      if (!(field in task)) {
        return {
          valid: false,
          error: `Task at index ${i} is missing required field '${field}'.`,
        };
      }
    }
  }

  return {
    valid: true,
    data: {
      version: obj.version as string,
      exportedAt: (obj.exportedAt as string) || "",
      tasks: obj.tasks as StudyTask[],
      chatCurrent: obj.chatCurrent,
    },
  };
}

export async function importBackup(file: File): Promise<ValidationResult> {
  if (!file.name.endsWith(".json")) {
    return { valid: false, error: "File must be a .json file." };
  }

  let parsed: unknown;
  try {
    const text = await file.text();
    parsed = JSON.parse(text);
  } catch {
    return { valid: false, error: "Failed to parse JSON. File may be corrupted." };
  }

  const result = validateBackupData(parsed);
  if (!result.valid || !result.data) return result;

  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(result.data.tasks));
    if (result.data.chatCurrent !== undefined) {
      localStorage.setItem(CHAT_KEY, JSON.stringify(result.data.chatCurrent));
    }
  } catch {
    return { valid: false, error: "Failed to write to localStorage." };
  }

  return result;
}

export function clearLocalData(): void {
  localStorage.removeItem(TASKS_KEY);
  localStorage.removeItem(CHAT_KEY);
}
