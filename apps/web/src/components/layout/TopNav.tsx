'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface TopNavProps {
  onOpenChat?: () => void;
}

export function TopNav({ onOpenChat }: TopNavProps) {
  const pathname = usePathname();
  const isDemo = pathname === '/chat-demo';

  return (
    <nav className="topnav">
      <div className="topnav-inner">
        <Link className="brand" href="/">
          <span className="brand-mark">S</span>
          <span>
            <span className="brand-name">SpurMart</span>
            <span className="brand-sub"> · Support</span>
          </span>
        </Link>

        <div className="tabnav" role="tablist">
          <Link href="/" role="tab" data-active={(!isDemo).toString()}>
            <button data-active={(!isDemo).toString()}>Overview</button>
          </Link>
          <Link href="/chat-demo" role="tab" data-active={isDemo.toString()}>
            <button data-active={isDemo.toString()}>Chat demo</button>
          </Link>
        </div>

        <div className="topnav-spacer" />
        <div className="nav-links">
          <a href="#">Docs</a>
          <a href="#">Pricing</a>
          <a href="#">Status</a>
        </div>
        <button className="btn btn-primary btn-tiny" onClick={onOpenChat}>
          Talk to agent
        </button>
      </div>
    </nav>
  );
}
