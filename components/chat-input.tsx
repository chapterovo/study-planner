"use client";

import { useState, useRef, KeyboardEvent, ClipboardEvent } from "react";
import { Send, Paperclip, X } from "lucide-react";
import { convertFileListToFileUIParts } from "ai";
import type { FileUIPart } from "ai";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 4;
const ACCEPT = "image/*,.pdf,.txt,.md,.csv";

interface ChatInputProps {
  onSend: (message: string, files?: FileUIPart[]) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<FileUIPart[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSend() {
    const trimmed = value.trim();
    if ((!trimmed && attachments.length === 0) || disabled) return;
    onSend(trimmed, attachments.length > 0 ? attachments : undefined);
    setValue("");
    setAttachments([]);
    setFileError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleInput() {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 120) + "px";
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setFileError(null);

    const remaining = MAX_FILES - attachments.length;
    if (files.length > remaining) {
      setFileError(`Maximum ${MAX_FILES} files allowed`);
      e.target.value = "";
      return;
    }

    for (let i = 0; i < files.length; i++) {
      if (files[i].size > MAX_FILE_SIZE) {
        setFileError(`File "${files[i].name}" exceeds 10MB limit`);
        e.target.value = "";
        return;
      }
    }

    const parts = await convertFileListToFileUIParts(files);
    setAttachments((prev) => [...prev, ...parts]);
    e.target.value = "";
  }

  function removeAttachment(index: number) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  async function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;

    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }

    if (files.length === 0) return;
    e.preventDefault();
    setFileError(null);

    const remaining = MAX_FILES - attachments.length;
    if (files.length > remaining) {
      setFileError(`Maximum ${MAX_FILES} files allowed`);
      return;
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`File "${file.name}" exceeds 10MB limit`);
        return;
      }
    }

    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    const parts = await convertFileListToFileUIParts(dt.files);
    setAttachments((prev) => [...prev, ...parts]);
  }

  const canSend = (value.trim() || attachments.length > 0) && !disabled;

  return (
    <div className="space-y-2">
      {attachments.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {attachments.map((file, i) => (
            <div key={i} className="relative group">
              {file.mediaType.startsWith("image/") ? (
                <img
                  src={file.url}
                  alt={file.filename || "attachment"}
                  className="w-14 h-14 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-[10px] text-gray-500 font-medium">
                  {file.filename?.split(".").pop()?.toUpperCase() || "FILE"}
                </div>
              )}
              <button
                onClick={() => removeAttachment(i)}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {fileError && (
        <p className="text-xs text-red-500">{fileError}</p>
      )}

      <div className="flex items-end gap-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || attachments.length >= MAX_FILES}
          className={cn(
            "p-3 rounded-xl transition-colors",
            disabled || attachments.length >= MAX_FILES
              ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
              : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          )}
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT}
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          onPaste={handlePaste}
          disabled={disabled}
          placeholder="Ask anything about your learning..."
          rows={1}
          className={cn(
            "flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/40",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        />

        <button
          onClick={handleSend}
          disabled={!canSend}
          className={cn(
            "p-3 rounded-xl transition-colors",
            !canSend
              ? "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          )}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
