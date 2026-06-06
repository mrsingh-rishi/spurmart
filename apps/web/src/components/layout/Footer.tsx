export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="brand-mark">S</div>
          <div>
            <div className="footer-name">SpurMart AI Support</div>
            <div className="footer-sub">Customer support that scales with your store.</div>
          </div>
        </div>
        <div className="footer-cols">
          <div className="footer-col">
            <div className="footer-col-title">Product</div>
            <a href="#">Overview</a>
            <a href="#">Chat demo</a>
            <a href="#">Pricing</a>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Resources</div>
            <a href="#">Documentation</a>
            <a href="#">Policy editor</a>
            <a href="#">Changelog</a>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Company</div>
            <a href="#">About</a>
            <a href="#">Careers</a>
            <a href="#">Contact</a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 SpurMart, Inc.</span>
        <span className="footer-meta">
          All systems normal · <span className="online-dot" /> 99.98% uptime
        </span>
      </div>
    </footer>
  );
}
