import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HireXpert - Scalable Multi-Agent AI Recruitment Platform',
  description: 'Enterprise AI screening system built for high throughput (20,000+ users), multi-agent matching, shortlisting, and automated interview scheduling.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-white text-slate-900">
      <body className="min-h-screen bg-white font-sans antialiased selection:bg-blue-100">
        {children}
      </body>
    </html>
  );
}
