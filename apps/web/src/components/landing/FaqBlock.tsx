'use client';

import { useState } from 'react';

interface FaqItem {
  q: string;
  a: string;
}

const faqs: FaqItem[] = [
  { q: 'What is your return policy?', a: '30 days, unused and in original packaging. Refunds within 5–7 business days after inspection.' },
  { q: 'Do you ship internationally?', a: 'Yes — USA shipping takes 7–12 business days. India: 3–5 business days; free above ₹999.' },
  { q: 'Can I change or cancel an order?', a: 'Yes, within 2 hours of placing it. After that, the order is locked for fulfillment.' },
  { q: 'Which payments are supported?', a: 'UPI, credit/debit cards, Razorpay, and Stripe. Cash on Delivery is available in India only.' },
  { q: 'When is support available?', a: 'Monday to Saturday, 10 AM to 7 PM IST. The AI agent is available around the clock.' },
];

interface FaqBlockProps {
  onOpenChat?: () => void;
}

export function FaqBlock({ onOpenChat }: FaqBlockProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section className="faq container">
      <div className="section-head faq-head">
        <span className="section-eyebrow">Support topics</span>
        <h2 className="section-title serif">The questions we hear most.</h2>
        <p className="faq-sub">Anything not listed below — ask the agent directly.</p>
      </div>
      <div className="faq-list">
        {faqs.map((f, i) => (
          <details
            key={i}
            className="faq-item"
            open={openIndex === i}
            onClick={(e) => {
              e.preventDefault();
              setOpenIndex(openIndex === i ? -1 : i);
            }}
          >
            <summary>
              <span>{f.q}</span>
              <span className="faq-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <div className="faq-cta">
        <span>Still stuck?</span>
        <button className="btn btn-ghost btn-tiny" onClick={onOpenChat}>
          Ask the agent
        </button>
      </div>
    </section>
  );
}
