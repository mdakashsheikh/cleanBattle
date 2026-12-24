'use client';
import { PrimeReactProvider } from 'primereact/api';
import { LayoutProvider } from '@/layout/context/layoutcontext';

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <PrimeReactProvider value={{ ripple: true }}>
            <LayoutProvider>{children}</LayoutProvider>
        </PrimeReactProvider>
    );
}
