import { AgentAvatar } from './AgentAvatar';
import { Suggestions } from './Suggestions';

interface EmptyStateProps {
  agentName: string;
  suggestions: string[];
  onPick: (q: string) => void;
}

export function EmptyState({ agentName, suggestions, onPick }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-card">
        <AgentAvatar name={agentName} size={48} />
        <div className="empty-greeting">
          <span className="serif empty-title">Hi, I&apos;m {agentName.split(' ')[0]}.</span>
          <span className="empty-sub">
            Ask me about shipping, returns, refunds, payments, or order changes.
          </span>
        </div>
      </div>
      <Suggestions items={suggestions} onPick={onPick} label="Try one of these" />
    </div>
  );
}
