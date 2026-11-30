import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Mrakshak — AI Scam & SMS Awareness',
  description:
    'AI-assisted SMS and digital threat awareness companion for spotting phishing, fake KYC, and UPI scam indicators.',
  openGraph: {
    title: 'Mrakshak — AI Scam & SMS Awareness',
    description:
      'AI-assisted SMS and digital threat awareness companion for spotting phishing, fake KYC, and UPI scam indicators.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mrakshak — AI Scam & SMS Awareness',
    description:
      'AI-assisted SMS and digital threat awareness companion for spotting phishing, fake KYC, and UPI scam indicators.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="font-sans antialiased bg-[#fef9f2] text-[#1d1b18] selection:bg-[#CCD5FF] selection:text-black"
        style={{ fontFamily: 'var(--font-plus-jakarta), sans-serif' }}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
