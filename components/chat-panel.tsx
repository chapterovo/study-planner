"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { FileUIPart, UIMessage } from "ai";
import { Trash2, BookOpen } from "lucide-react";
import { ChatMessage } from "./chat-message";
import { ChatInput } from "./chat-input";
import { ModelSelector } from "./model-selector";
import { ChatEmptyState } from "./chat-empty-state";
import { DEFAULT_AI_SETTINGS } from "@/lib/ai-config";
import { getTasks } from "@/lib/storage";
import { getCurrentWeekDates } from "@/lib/date";
import { cn } from "@/lib/utils";

function buildStudyContext(): string {
  const weekDates = getCurrentWeekDates();
  const tasks = getTasks().filter((t) => weekDates.includes(t.date));
  if (tasks.length === 0) return "";

  const lines = tasks.slice(0, 30).map(
    (t) => `- ${t.date}: ${t.title} [${t.status}, ${t.priority}]`
  );
  return `Current weekly study tasks:\n${lines.join("\n")}`;
}

let msgIdCounter = 0;
function genId() {
  return `img-${Date.now()}-${++msgIdCounter}`;
}

export function ChatPanel() {
  const [model, setModel] = useState(DEFAULT_AI_SETTINGS.defaultModel);
  const [includeContext, setIncludeContext] = useState(true);
  const [imageLoading, setImageLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: {
        model,
        studyContext: includeContext ? buildStudyContext() : undefined,
      },
    }),
  });

  const isLoading = status === "submitted" || status === "streaming" || imageLoading;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleImageGeneration(text: string) {
    const userMsg: UIMessage = {
      id: genId(),
      role: "user",
      parts: [{ type: "text", text }],
    };
    setMessages((prev) => [...prev, userMsg]);
    setImageLoading(true);

    try {
      const res = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });
      const data = await res.json();

      if (!res.ok) {
        const errMsg: UIMessage = {
          id: genId(),
          role: "assistant",
          parts: [{ type: "text", text: data.error || "Image generation failed." }],
        };
        setMessages((prev) => [...prev, errMsg]);
        return;
      }

      const assistantMsg: UIMessage = {
        id: genId(),
        role: "assistant",
        parts: [
          { type: "file", mediaType: data.mediaType || "image/png", url: data.url, filename: "generated-image.png" },
        ],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const errMsg: UIMessage = {
        id: genId(),
        role: "assistant",
        parts: [{ type: "text", text: "Failed to generate image. Please try again." }],
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setImageLoading(false);
    }
  }

  function handleSend(text: string, files?: FileUIPart[]) {
    if (model === "gpt-image-2" && text && !files) {
      handleImageGeneration(text);
      return;
    }
    sendMessage({ text, files });
  }

  function handleClear() {
    setMessages([]);
  }

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200/60 dark:border-gray-800/60 flex-wrap">
        <ModelSelector value={model} onChange={setModel} disabled={isLoading} />

        <label className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeContext}
            onChange={(e) => setIncludeContext(e.target.checked)}
            className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500/40"
          />
          <BookOpen className="w-3.5 h-3.5" />
          Include study context
        </label>

        {messages.length > 0 && (
          <button
            onClick={handleClear}
            className="ml-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto py-6 space-y-4">
        {messages.length === 0 && !error ? (
          <ChatEmptyState />
        ) : (
          messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))
        )}

        {isLoading && messages.length > 0 && messages[messages.length - 1].role === "user" && (
          <div className="flex gap-3">
            <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
              <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-500 animate-spin" />
            </div>
            <div className="rounded-2xl rounded-bl-md bg-gray-100 dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-400">
              {imageLoading ? "Generating image..." : "Thinking..."}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-800/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error.message || "Something went wrong. Please try again."}
          </div>
        )}
      </div>

      <div className={cn("pt-4 border-t border-gray-200/60 dark:border-gray-800/60")}>
        <ChatInput onSend={handleSend} disabled={isLoading} />
      </div>
    </div>
  );
}
