'use client';

import { useAutoScroll } from '@/hooks/useAutoScroll';
import { MessageBubble } from './MessageBubble';
import { EmptyState } from './EmptyState';
import { ErrorBanner } from './ErrorBanner';
import { Suggestions } from './Suggestions';
import { TypingDots } from './TypingDots';
import { AgentAvatar } from './AgentAvatar';
import type { ChatMessage } from '@/hooks/useChatSocket';

interface ChatBodyProps {
  messages: ChatMessage[];
  pending: boolean;
  error: string | null;
  agentName: string;
  suggestions: string[];
  onPick: (q: string) => void;
  showEmpty?: boolean;
}

export function ChatBody({
  messages,
  pending,
  error,
  agentName,
  suggestions,
  onPick,
  showEmpty,
}: ChatBodyProps) {
  const scrollRef = useAutoScroll([messages.length, pending]);

  const hasStreaming = messages.some((m) => m.streaming);
  const showTyping = pending && !hasStreaming;
  const showInlineSuggestions =
    messages.length > 0 && messages.length < 3 && !pending && !error;

  return (
    <div className="chat-body" ref={scrollRef}>
      {showEmpty && messages.length === 0 && !error && (
        <EmptyState agentName={agentName} suggestions={suggestions} onPick={onPick} />
      )}
      <div className="messages">
        {messages.map((m, i) => (
          <MessageBubble
            key={m.id}
            message={m}
            agentName={agentName}
            isNew={i === messages.length - 1}
          />
        ))}
        {showTyping && (
          <div className="row row-agent">
            <AgentAvatar name={agentName} size={26} />
            <div className="bubble-stack">
              <div className="bubble bubble-agent">
                <TypingDots />
              </div>
            </div>
          </div>
        )}
      </div>
      {error && <ErrorBanner message={error} />}
      {showInlineSuggestions && (
        <Suggestions items={suggestions.slice(0, 3)} onPick={onPick} label="Or try" />
      )}
    </div>
  );
}
