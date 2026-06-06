import type { ReactNode } from 'react';
import { AgentAvatar } from './AgentAvatar';
import { TypingDots } from './TypingDots';
import type { ChatMessage } from '@/hooks/useChatSocket';

// Ported exactly from handoff renderRich + renderInline
function renderInline(s: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last) parts.push(s.slice(last, m.index));
    parts.push(<strong key={k++}>{m[1]}</strong>);
    last = re.lastIndex;
  }
  if (last < s.length) parts.push(s.slice(last));
  return parts;
}

function renderRich(text: string): ReactNode[] {
  if (!text) return [];
  const lines = String(text).replace(/\r\n/g, '\n').split('\n');
  const nodes: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    // Bullet group
    if (/^\s*-\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*-\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*-\s+/, ''));
        i++;
      }
      nodes.push(
        <ul key={key++} className="bubble-list">
          {items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}
        </ul>,
      );
      continue;
    }

    // Blockquote group
    if (/^\s*>\s?/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      nodes.push(
        <blockquote key={key++} className="bubble-quote">
          {items.join(' ')}
        </blockquote>,
      );
      continue;
    }

    // Paragraph
    const para = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*-\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i])
    ) {
      para.push(lines[i]);
      i++;
    }
    nodes.push(<p key={key++} className="bubble-p">{renderInline(para.join(' '))}</p>);
  }
  return nodes;
}

function formatTime(ts: string) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

interface MessageBubbleProps {
  message: ChatMessage;
  agentName: string;
  isNew?: boolean;
}

export function MessageBubble({ message, agentName, isNew }: MessageBubbleProps) {
  const isUser = message.sender === 'user';
  return (
    <div className={`row row-${isUser ? 'user' : 'agent'}`}>
      {!isUser && <AgentAvatar name={agentName} size={26} />}
      <div className="bubble-stack">
        <div className={`bubble ${isUser ? 'bubble-user' : 'bubble-agent'}${isNew ? ' is-new' : ''}`}>
          {isUser ? (
            <p className="bubble-p">{message.text}</p>
          ) : message.streaming && !message.text ? (
            <TypingDots />
          ) : (
            renderRich(message.text)
          )}
        </div>
        {!message.streaming && (
          <div className="bubble-meta">
            {isUser ? 'You' : agentName} · {formatTime(message.createdAt)}
          </div>
        )}
      </div>
    </div>
  );
}
