import type { Metadata } from 'next';
import './globals.css';
import { ClientLayout } from './compoents/ClientLayout';

export const metadata: Metadata = {
  title: 'InterVue X - AI-Powered Interview Prep',
  description: 'Practice with realistic AI avatars, get instant feedback, and land your dream job faster.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
