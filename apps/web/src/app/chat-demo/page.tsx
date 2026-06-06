import { TopNav } from '@/components/layout/TopNav';
import { ChatDemo } from '@/components/chat/ChatDemo';

export const metadata = {
  title: 'Chat Demo — SpurMart AI Support',
  description: 'Try the SpurMart AI support agent live.',
};

export default function ChatDemoPage() {
  return (
    <div className="app">
      <TopNav />
      <ChatDemo />
    </div>
  );
}
