import type { Metadata } from 'next';
import { siteUrl } from '@/landing/siteUrl';
import '@/styles/globals.css';

export const metadata: Metadata = {
    title: 'CleanBattle',
    metadataBase: siteUrl ? new URL(siteUrl) : undefined
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-scroll-behavior="smooth" className="motion-safe:scroll-smooth">
            <body>{children}</body>
        </html>
    );
}
