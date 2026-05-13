import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Profy — AI Full-Stack App Generator',
  description:
    'Describe your app idea and get a complete Go + Next.js project scaffold instantly. Powered by Google Gemini.',
  keywords: ['AI', 'code generator', 'Go', 'Next.js', 'Gemini', 'full-stack'],
  openGraph: {
    title: 'Profy — AI Full-Stack App Generator',
    description: 'Describe your app idea. Get Go + Next.js code instantly.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
