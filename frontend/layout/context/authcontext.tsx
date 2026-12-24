'use client';
import { Button } from 'primereact/button';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AppLoadingScreen from '@/layout/loading/AppLoadingScreen';
import { getErrorMessage } from '@/services/api';
import { authService } from '@/services/auth';
import type { Admin } from '@/types';

interface AuthContextValue {
    admin: Admin;
    /** Call it after saving the profile. */
    setAdmin: (admin: Admin) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** The logged in admin. Only for components inside `AuthProvider`. */
export function useAuth(): AuthContextValue {
    const auth = useContext(AuthContext);
    if (!auth) throw new Error('useAuth needs an AuthProvider');
    return auth;
}

/** Shows its content only to a logged in admin. Others are sent to the login page by the API client. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [admin, setAdmin] = useState<Admin | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(
        () =>
            authService
                .me()
                .then(setAdmin)
                .catch((e) => setError(getErrorMessage(e))),
        []
    );

    useEffect(() => {
        load();
    }, [load]);

    if (admin) return <AuthContext value={{ admin, setAdmin }}>{children}</AuthContext>;
    if (!error) return <AppLoadingScreen />;

    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="m-0">{error}</p>
            <Button
                label="Try again"
                icon="pi pi-refresh"
                onClick={() => {
                    setError(null);
                    load();
                }}
            />
        </div>
    );
}
