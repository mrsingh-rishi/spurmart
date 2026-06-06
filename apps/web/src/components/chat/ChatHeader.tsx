import { AgentAvatar } from './AgentAvatar';

interface ChatHeaderProps {
  agentName: string;
  agentRole: string;
  onReset: () => void;
  onClose?: () => void;
  compact?: boolean;
  showClose?: boolean;
}

export function ChatHeader({
  agentName, agentRole,
  onReset, onClose,
  compact, showClose,
}: ChatHeaderProps) {
  return (
    <header className={`chat-header${compact ? ' compact' : ''}`}>
      <div className="chat-header-id">
        <AgentAvatar name={agentName} size={compact ? 30 : 36} />
        <div className="chat-header-meta">
          <div className="chat-header-name">
            <span>{agentName}</span>
            <span className="chat-header-badge">AI</span>
          </div>
          <div className="chat-header-status">
            <span className="online-dot" /> {agentRole}
          </div>
        </div>
      </div>

      <div className="chat-header-actions">
        {/* Reset */}
        <button className="icon-btn" title="Reset conversation" onClick={onReset} aria-label="Reset conversation">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" />
          </svg>
        </button>

        {/* Close */}
        {showClose && onClose && (
          <button className="icon-btn" title="Close" onClick={onClose} aria-label="Close chat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}
