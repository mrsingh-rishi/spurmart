'use client';

import { useState } from 'react';
import { FloatingWidget } from './FloatingWidget';

export function ChatWidget() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open ? (
        <FloatingWidget onClose={() => setOpen(false)} />
      ) : (
        <button
          className="widget-launcher"
          aria-label="Open chat"
          onClick={() => setOpen(true)}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12a8 8 0 0 1-11.8 7.06L4 20l1.05-4.94A8 8 0 1 1 21 12z" />
          </svg>
          <span className="launcher-badge" />
        </button>
      )}
    </>
  );
}
