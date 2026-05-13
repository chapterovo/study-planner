"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { AI_MODEL_OPTIONS } from "@/lib/ai-config";
import { cn } from "@/lib/utils";

interface ModelSelectorProps {
  value: string;
  onChange: (modelId: string) => void;
  disabled?: boolean;
}

export function ModelSelector({ value, onChange, disabled }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = AI_MODEL_OPTIONS.find((m) => m.id === value);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={cn(
          "flex items-center gap-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-gray-50 dark:hover:bg-gray-750",
          disabled && "opacity-50 cursor-not-allowed",
          open && "ring-2 ring-blue-500/40"
        )}
      >
        <span className="text-gray-700 dark:text-gray-200">{selected?.label ?? value}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 text-gray-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1.5 z-50 min-w-[180px] rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg py-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
          {AI_MODEL_OPTIONS.map((model) => (
            <button
              key={model.id}
              type="button"
              onClick={() => { onChange(model.id); setOpen(false); }}
              className={cn(
                "w-full text-left px-4 py-2 text-sm transition-colors",
                model.id === value
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750"
              )}
            >
              {model.label}
              {model.description && (
                <span className="ml-2 text-xs text-gray-400 dark:text-gray-500">{model.description}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
