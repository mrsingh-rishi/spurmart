'use client';

import { useEffect, useRef } from 'react';

interface ComposerProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  compact?: boolean;
  placeholder?: string;
}

export function Composer({ value, onChange, onSubmit, disabled, compact, placeholder }: ComposerProps) {
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 140) + 'px';
  }, [value]);

  return (
    <form
      className={`composer${compact ? ' compact' : ''}`}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <textarea
        ref={taRef}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder ?? 'Ask about shipping, returns, payments…'}
        aria-label="Message input"
      />
      <button
        type="submit"
        className="send-btn"
        disabled={disabled || !value.trim()}
        aria-label="Send message"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12l14-7-4 14-3-6-7-1z" />
        </svg>
      </button>
    </form>
  );
}
