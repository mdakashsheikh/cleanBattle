import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
    title: 'CleanBattle',
    icons: '/favicon1.png'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-scroll-behavior="smooth" className="motion-safe:scroll-smooth">
            <body>{children}</body>
        </html>
    );
}
