import Link from 'next/link';

interface HeroProps {
  onOpenChat?: () => void;
}

export function Hero({ onOpenChat }: HeroProps) {
  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="eyebrow">
          <span className="dot" /> Live demo · powered by Claude
        </div>
        <h1 className="hero-title serif">
          Customer support that
          <br />
          <em>answers the moment</em> a question shows up.
        </h1>
        <p className="hero-sub">
          SpurMart&apos;s AI support agent replies instantly from your store&apos;s own
          policies — shipping, returns, refunds, payments, order changes — so your
          customers never wait for an inbox.
        </p>
        <div className="hero-cta">
          <Link href="/chat-demo" className="btn btn-primary">
            Open chat demo
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </Link>
          <button className="btn btn-ghost" onClick={onOpenChat}>
            Or ask the widget
          </button>
        </div>
        <div className="hero-meta">
          <span><b>3–5 day</b> India shipping</span>
          <span className="dot" />
          <span><b>30-day</b> returns</span>
          <span className="dot" />
          <span>Mon–Sat · 10 AM – 7 PM IST</span>
        </div>
      </div>
      <div className="hero-decor" aria-hidden="true">
        <div className="decor-bubble decor-agent">
          <div className="decor-meta">SpurMart</div>
          <div className="decor-line w-90" />
          <div className="decor-line w-60" />
        </div>
        <div className="decor-bubble decor-user">
          <div className="decor-meta">You</div>
          <div className="decor-line w-70 light" />
        </div>
        <div className="decor-bubble decor-agent decor-3">
          <div className="decor-meta">SpurMart</div>
          <div className="decor-line w-90" />
          <div className="decor-line w-80" />
          <div className="decor-line w-50" />
        </div>
      </div>
    </section>
  );
}
