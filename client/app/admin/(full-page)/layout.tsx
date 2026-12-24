import AppConfig from '@/layout/AppConfig';

export default function FullPageLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            {children}
            <AppConfig />
        </>
    );
}
