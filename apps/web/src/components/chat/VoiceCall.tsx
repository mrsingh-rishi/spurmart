'use client';

import { useEffect } from 'react';
import { useVoiceCall } from '@/hooks/useVoiceCall';
import { AgentAvatar } from './AgentAvatar';
import { AGENT_NAME } from '@/lib/constants';

interface VoiceCallProps {
  sessionId?: string | null;
}

export function VoiceCall({ sessionId }: VoiceCallProps) {
  const { state, errorMsg, isMuted, startCall, endCall, toggleMute } = useVoiceCall(sessionId);

  useEffect(() => {
    startCall();
    return () => endCall();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stateLabel =
    state === 'connecting' ? 'Connecting…' :
    state === 'listening'  ? 'Listening…' :
    state === 'speaking'   ? 'Sage is speaking…' :
    state === 'error'      ? 'Connection failed' :
    'Starting call…';

  return (
    <div className="voice-call">
      <div className={`voice-avatar-wrap ${state === 'speaking' ? 'speaking' : state === 'listening' ? 'listening' : ''}`}>
        <div className="voice-ring" />
        <div className="voice-ring" />
        <div className="voice-ring" />
        <div className="voice-agent-avatar">
          <span style={{ fontSize: 22, fontWeight: 800 }}>
            {AGENT_NAME[0]}
          </span>
        </div>
      </div>

      <div className="voice-status">
        <div className="voice-agent-name">{AGENT_NAME}</div>
        <div className={`voice-state-label ${state === 'listening' || state === 'speaking' ? 'active' : ''}`}>
          {errorMsg ?? stateLabel}
        </div>
      </div>

      <div className="voice-controls">
        {/* Mute */}
        <button
          className={`voice-btn ${isMuted ? 'muted' : ''}`}
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          title={isMuted ? 'Unmute' : 'Mute'}
          disabled={state === 'connecting' || state === 'idle'}
        >
          {isMuted ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="1" y1="1" x2="23" y2="23"/>
              <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
              <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          )}
        </button>

        {/* End call */}
        <button className="voice-btn end-call" onClick={endCall} aria-label="End call" title="End call">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.42 19.42 0 0 1 3.07 13a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 2 2.18V2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L6 9.91"/>
            <line x1="23" y1="1" x2="1" y2="23"/>
          </svg>
        </button>
      </div>

      <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', maxWidth: 240, lineHeight: 1.5 }}>
        Powered by OpenAI Realtime · SpurMart policies only
      </div>
    </div>
  );
}
