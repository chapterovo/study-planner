import { PageHeader } from "@/components/page-header";
import { ChatPanel } from "@/components/chat-panel";

export default function ChatPage() {
  return (
    <div className="flex flex-col h-[calc(100dvh-3rem)] lg:h-[calc(100dvh-5rem)] overflow-hidden">
      <PageHeader
        title="AI Chat"
        description="Get help with your learning using AI assistants."
      />
      <ChatPanel />
    </div>
  );
}
