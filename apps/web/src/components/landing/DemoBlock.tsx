import Link from 'next/link';

export function DemoPreview() {
  return (
    <div className="demo-preview" aria-hidden="true">
      <div className="demo-preview-header">
        <span className="agent-avatar" style={{ width: 24, height: 24, fontSize: 10 }}>
          <span className="agent-avatar-inner">SP</span>
        </span>
        <span className="demo-preview-name">SpurMart Support</span>
        <span className="demo-preview-ai">AI</span>
      </div>
      <div className="demo-preview-body">
        <div className="dp-bubble dp-user">Do you ship to USA?</div>
        <div className="dp-bubble dp-agent">
          <p>Yes — we ship to the <b>USA</b>.</p>
          <ul>
            <li>USA delivery: 7–12 business days</li>
            <li>India delivery: 3–5 business days</li>
            <li>Free shipping above ₹999 (India only)</li>
          </ul>
        </div>
        <div className="dp-bubble dp-user">What about refunds?</div>
      </div>
      <div className="demo-preview-input">
        <span>Ask about payments, returns, hours…</span>
        <span className="demo-preview-send" />
      </div>
    </div>
  );
}

export function DemoBlock() {
  return (
    <section className="demo-block container">
      <div className="demo-card">
        <div className="demo-copy">
          <span className="section-eyebrow">Try it live</span>
          <h2 className="section-title serif">A real conversation — running right now.</h2>
          <p className="demo-sub">
            The chat widget at the bottom-right is connected to a live model. Ask anything
            about our return window, shipping zones, or payment methods.
          </p>
          <ul className="demo-list">
            <li><span className="li-dot" /> Try &quot;What is your return policy?&quot;</li>
            <li><span className="li-dot" /> Try &quot;Do you ship to USA?&quot;</li>
            <li><span className="li-dot" /> Try &quot;How long does refund processing take?&quot;</li>
          </ul>
          <Link href="/chat-demo" className="btn btn-primary">
            Open the full chat demo
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        <DemoPreview />
      </div>
    </section>
  );
}
