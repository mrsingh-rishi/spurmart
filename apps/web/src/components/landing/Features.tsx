import type { ReactNode } from 'react';

interface Feature {
  title: string;
  body: string;
  icon: ReactNode;
}

const features: Feature[] = [
  {
    title: 'Instant AI replies',
    body: 'Customers get an answer in under a second — no waiting on an inbox or a queue.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    ),
  },
  {
    title: 'Grounded in your policies',
    body: 'Replies pull from a single source of truth: shipping, returns, refunds, payments, hours.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5V6a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" />
        <path d="M8 8h8M8 12h6" />
      </svg>
    ),
  },
  {
    title: 'Picks up where you left off',
    body: 'Conversation history is restored on reload, so the next reply already has context.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v5h5" />
      </svg>
    ),
  },
];

export function Features() {
  return (
    <section className="features container">
      <div className="section-head">
        <span className="section-eyebrow">Why teams ship it</span>
        <h2 className="section-title serif">Three things it gets right.</h2>
      </div>
      <div className="features-grid">
        {features.map((f, i) => (
          <article key={i} className="feature-card">
            <span className="feature-icon">{f.icon}</span>
            <h3 className="feature-title">{f.title}</h3>
            <p className="feature-body">{f.body}</p>
            <span className="feature-step">0{i + 1}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
