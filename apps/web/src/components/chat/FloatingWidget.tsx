'use client';

import { ChatHeader } from './ChatHeader';
import { ChatBody } from './ChatBody';
import { Composer } from './Composer';
import { useChatSocket } from '@/hooks/useChatSocket';
import { AGENT_NAME, AGENT_ROLE, SUGGESTIONS } from '@/lib/constants';

interface FloatingWidgetProps {
  onClose: () => void;
}

export function FloatingWidget({ onClose }: FloatingWidgetProps) {
  const chat = useChatSocket();

  return (
    <div className="widget-floating">
      <ChatHeader
        agentName={AGENT_NAME}
        agentRole={AGENT_ROLE}
        onReset={chat.reset}
        onClose={onClose}
        showClose
        compact
      />

      <ChatBody
        messages={chat.messages}
        pending={chat.pending}
        error={chat.error}
        agentName={AGENT_NAME}
        suggestions={SUGGESTIONS}
        onPick={(q) => chat.send(q)}
        showEmpty
      />
      <Composer
        value={chat.input}
        onChange={chat.setInput}
        onSubmit={() => chat.send(chat.input)}
        disabled={chat.pending}
        compact
      />
      <div className="widget-hint">
        <span>Powered by Claude</span>
        <span className="dot" />
        <span>Replies use store policies only</span>
      </div>
    </div>
  );
}
