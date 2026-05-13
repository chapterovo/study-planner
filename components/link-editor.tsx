"use client";

import { Plus, Trash2 } from "lucide-react";
import { StudyLink, LinkType } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

interface LinkEditorProps {
  links: StudyLink[];
  onChange: (links: StudyLink[]) => void;
}

const linkTypes: { value: LinkType; label: string }[] = [
  { value: "article", label: "Article" },
  { value: "video", label: "Video" },
  { value: "docs", label: "Docs" },
  { value: "course", label: "Course" },
  { value: "other", label: "Other" },
];

export function LinkEditor({ links, onChange }: LinkEditorProps) {
  function addLink() {
    onChange([...links, { id: uuidv4(), title: "", url: "", type: "article" }]);
  }

  function removeLink(id: string) {
    onChange(links.filter((l) => l.id !== id));
  }

  function updateLink(id: string, field: keyof StudyLink, value: string) {
    onChange(
      links.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Links
        </label>
        <button
          type="button"
          onClick={addLink}
          className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
        >
          <Plus className="w-3.5 h-3.5" />
          Add link
        </button>
      </div>

      {links.length === 0 && (
        <p className="text-xs text-gray-400 dark:text-gray-500">
          No links added yet.
        </p>
      )}

      {links.map((link) => (
        <div
          key={link.id}
          className="flex flex-col gap-2 rounded-xl border border-gray-200/60 dark:border-gray-800/60 bg-gray-50 dark:bg-gray-800/30 p-3"
        >
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Title (optional)"
              value={link.title}
              onChange={(e) => updateLink(link.id, "title", e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-1.5 text-sm"
            />
            <select
              value={link.type}
              onChange={(e) => updateLink(link.id, "type", e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1.5 text-sm"
            >
              {linkTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => removeLink(link.id)}
              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-500"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <input
            type="url"
            placeholder="https://..."
            value={link.url}
            onChange={(e) => updateLink(link.id, "url", e.target.value)}
            className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-1.5 text-sm"
          />
        </div>
      ))}
    </div>
  );
}
