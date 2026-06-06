import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SpurMart AI Support',
  description: 'Customer support that answers the moment a question shows up.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
