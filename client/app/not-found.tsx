import Link from 'next/link';
import { landingFont } from '@/landing/font';

export default function NotFound() {
    return (
        <main className={`${landingFont.className} flex min-h-screen flex-col items-center justify-center gap-4 bg-mist p-6 text-center text-ink`}>
            <img src="/layout/images/logo.png" alt="CleanBattle" className="h-12" />
            <h1 className="mt-4 text-3xl font-bold" lang="bn">
                পেজটি খুঁজে পাওয়া যায়নি
            </h1>
            <p>This page does not exist.</p>
            <Link href="/" className="rounded-lg bg-navy px-6 py-3 font-semibold text-white hover:bg-ink">
                হোম পেজ · Home page
            </Link>
        </main>
    );
}
