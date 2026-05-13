export type TaskStatus = "todo" | "doing" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type LinkType = "article" | "video" | "docs" | "course" | "other";

export interface StudyLink {
  id: string;
  title: string;
  url: string;
  type: LinkType;
}

export interface StudyTask {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  status: TaskStatus;
  priority: TaskPriority;
  links: StudyLink[];
  createdAt: string;
  updatedAt: string;
}

// AI types

export type AIProvider = "openai" | "gemini" | "zeoapi";

export interface AIModelOption {
  id: string;
  provider: AIProvider;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface AISettings {
  defaultProvider: AIProvider;
  defaultModel: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

// Backup types

export interface BackupData {
  version: string;
  exportedAt: string;
  tasks: StudyTask[];
  chatCurrent?: unknown;
}
