import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Task Tracker',
  description: 'Система учёта внутренних задач',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
