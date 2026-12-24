import type { Metadata } from 'next';
import Providers from './providers';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primeicons/primeicons.css';
import '@/styles/layout/layout.scss';

export const metadata: Metadata = {
    title: 'CleanBattle Admin',
    robots: 'noindex, nofollow'
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return <Providers>{children}</Providers>;
}
