import { PageHeader } from "@/components/page-header";
import { ChatPanel } from "@/components/chat-panel";

export default function ChatPage() {
  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="AI Chat"
        description="Get help with your learning using AI assistants."
      />
      <ChatPanel />
    </div>
  );
}
