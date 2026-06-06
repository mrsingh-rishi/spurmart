'use client';

import { useState } from 'react';
import { TopNav } from '@/components/layout/TopNav';
import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { DemoBlock } from '@/components/landing/DemoBlock';
import { FaqBlock } from '@/components/landing/FaqBlock';
import { Footer } from '@/components/layout/Footer';
import { FloatingWidget } from '@/components/chat/FloatingWidget';

export default function LandingPage() {
  const [widgetOpen, setWidgetOpen] = useState(false);

  return (
    <div className="app">
      <TopNav onOpenChat={() => setWidgetOpen(true)} />
      <main className="landing">
        <Hero onOpenChat={() => setWidgetOpen(true)} />
        <Features />
        <DemoBlock />
        <FaqBlock onOpenChat={() => setWidgetOpen(true)} />
        <Footer />
      </main>
      {widgetOpen ? (
        <FloatingWidget onClose={() => setWidgetOpen(false)} />
      ) : (
        <button
          className="widget-launcher"
          aria-label="Open chat"
          onClick={() => setWidgetOpen(true)}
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
    </div>
  );
}
