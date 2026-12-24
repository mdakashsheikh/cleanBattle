import { AuthProvider } from '@/layout/context/authcontext';
import Layout from '@/layout/layout';

export default function MainLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <Layout>{children}</Layout>
        </AuthProvider>
    );
}
