import { Bot, Sparkles } from "lucide-react";

export function ChatEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="rounded-2xl bg-gray-100 dark:bg-gray-800 p-4 mb-4">
        <Bot className="w-8 h-8 text-gray-400 dark:text-gray-500" />
      </div>
      <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
        Start a conversation
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mb-6">
        Ask questions about your study plan, get explanations, or brainstorm learning strategies.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
        <Suggestion text="Help me plan my study week" />
        <Suggestion text="Explain React hooks simply" />
        <Suggestion text="Summarize my progress" />
        <Suggestion text="What should I focus on today?" />
      </div>
    </div>
  );
}

function Suggestion({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-gray-200/60 dark:border-gray-800/60 bg-gray-50 dark:bg-gray-800/30 px-3 py-2.5">
      <Sparkles className="w-3.5 h-3.5 text-gray-400 shrink-0" />
      <span className="text-xs text-gray-500 dark:text-gray-400">{text}</span>
    </div>
  );
}
