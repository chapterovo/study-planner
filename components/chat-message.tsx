"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Bot, User, FileText, ImageOff } from "lucide-react";
import type { UIMessage } from "ai";

interface ChatMessageProps {
  message: UIMessage;
}

function ImageWithFallback({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-gray-100 dark:bg-gray-700 px-4 py-3 text-sm text-gray-500">
        <ImageOff className="w-4 h-4" />
        Failed to load image
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className="rounded-xl max-w-full max-h-96 object-contain"
      loading="lazy"
    />
  );
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  const hasContent = message.parts.some(
    (p) => (p.type === "text" && p.text) || p.type === "file"
  );
  if (!hasContent) return null;

  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "shrink-0 w-7 h-7 rounded-full flex items-center justify-center",
          isUser
            ? "bg-blue-100 dark:bg-blue-900/50"
            : "bg-gray-100 dark:bg-gray-800"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        ) : (
          <Bot className="w-4 h-4 text-gray-500 dark:text-gray-400" />
        )}
      </div>
      <div
        className={cn(
          "rounded-2xl px-4 py-2.5 text-sm max-w-[80%] space-y-2",
          isUser
            ? "rounded-br-md bg-blue-600 text-white"
            : "rounded-bl-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        )}
      >
        {message.parts.map((part, i) => {
          if (part.type === "text" && part.text) {
            return (
              <p key={i} className="whitespace-pre-wrap">
                {part.text}
              </p>
            );
          }
          if (part.type === "file" && part.mediaType?.startsWith("image/")) {
            return (
              <ImageWithFallback
                key={i}
                src={part.url}
                alt={part.filename || "Image"}
              />
            );
          }
          if (part.type === "file") {
            return (
              <a
                key={i}
                href={part.url}
                download={part.filename}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-xs",
                  isUser
                    ? "bg-blue-500/30 hover:bg-blue-500/40"
                    : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                )}
              >
                <FileText className="w-4 h-4" />
                {part.filename || "Download file"}
              </a>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}
