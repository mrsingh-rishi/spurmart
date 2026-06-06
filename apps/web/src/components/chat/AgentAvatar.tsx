interface AgentAvatarProps {
  name: string;
  size?: number;
}

export function AgentAvatar({ name, size = 32 }: AgentAvatarProps) {
  const initials = (name || 'S')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <span
      className="agent-avatar"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      <span className="agent-avatar-inner">{initials}</span>
      <span className="agent-avatar-status" />
    </span>
  );
}
