'use client';

import { ChatHeader } from './ChatHeader';
import { ChatBody } from './ChatBody';
import { Composer } from './Composer';
import { useChatSocket } from '@/hooks/useChatSocket';
import { AGENT_NAME, AGENT_ROLE, SUGGESTIONS } from '@/lib/constants';

export function ChatDemo() {
  const chat = useChatSocket();

  return (
    <main className="chat-demo">
      <div className="chat-demo-shell">
        <aside className="chat-demo-aside">
          <div className="aside-block">
            <span className="aside-eyebrow">Demo mode</span>
            <h2 className="serif aside-title">A focused view of the chat.</h2>
            <p className="aside-sub">
              This is the same agent that powers the floating widget — answering live
              from your store&apos;s policies.
            </p>
          </div>

          <div className="aside-block">
            <div className="aside-section-title">Try asking</div>
            <div className="aside-chips">
              {SUGGESTIONS.slice(0, 4).map((q, i) => (
                <button key={i} className="aside-chip" onClick={() => chat.send(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="aside-block">
            <div className="aside-section-title">Knows about</div>
            <ul className="aside-topics">
              <li><span className="topic-key">Shipping</span><span className="topic-val">3–5d India · 7–12d USA</span></li>
              <li><span className="topic-key">Returns</span><span className="topic-val">30-day window</span></li>
              <li><span className="topic-key">Refunds</span><span className="topic-val">5–7 business days</span></li>
              <li><span className="topic-key">Payments</span><span className="topic-val">UPI · Cards · Razorpay · Stripe</span></li>
              <li><span className="topic-key">Order changes</span><span className="topic-val">Within 2 hours</span></li>
              <li><span className="topic-key">Hours</span><span className="topic-val">Mon–Sat · 10–7 IST</span></li>
            </ul>
          </div>

          <div className="aside-foot">
            <button className="btn btn-ghost btn-tiny" onClick={chat.reset}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" />
              </svg>
              Reset conversation
            </button>
            <span className="aside-foot-meta">Session saves locally</span>
          </div>
        </aside>

        <section className="chat-demo-main">
          <div className="widget-inline" style={{ height: '100%' }}>
            <ChatHeader
              agentName={AGENT_NAME}
              agentRole={AGENT_ROLE}
              onReset={chat.reset}
              showClose={false}
            />

            <ChatBody
              messages={chat.messages}
              pending={chat.pending}
              error={chat.error}
              agentName={AGENT_NAME}
              suggestions={SUGGESTIONS}
              onPick={(q) => chat.send(q)}
              showEmpty
            />
            <Composer
              value={chat.input}
              onChange={chat.setInput}
              onSubmit={() => chat.send(chat.input)}
              disabled={chat.pending}
            />
            <div className="widget-hint">
              <span>Replies based on SpurMart store policies</span>
              <span className="dot" />
              <span>Press Enter to send</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
