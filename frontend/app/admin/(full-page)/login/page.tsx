'use client';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { InputText } from 'primereact/inputtext';
import { Message } from 'primereact/message';
import { Password } from 'primereact/password';
import { useState } from 'react';
import { getErrorMessage } from '@/services/api';
import { authService } from '@/services/auth';

const LoginPage = () => {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const login = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await authService.login(email, password, remember);
            router.replace('/admin');
        } catch (loginError) {
            setError(getErrorMessage(loginError));
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-indigo-50 to-gray-50 p-4">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:p-10">
                <img src="/layout/images/logo.png" alt="CleanBattle" className="mx-auto h-16" />
                <h1 className="mt-6 mb-1 text-center text-2xl font-semibold">Admin login</h1>
                <p className="mb-8 text-center text-gray-600">Sign in to continue</p>

                <form onSubmit={login} className="flex flex-col gap-5">
                    {error && <Message severity="error" text={error} className="w-full justify-start" role="alert" />}

                    <div>
                        <label htmlFor="email" className="mb-2 block font-medium text-gray-900">
                            Email
                        </label>
                        <InputText id="email" type="email" autoComplete="username" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full" />
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-2 block font-medium text-gray-900">
                            Password
                        </label>
                        <Password
                            inputId="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                            toggleMask
                            feedback={false}
                            className="w-full"
                            inputClassName="w-full"
                            pt={{ iconField: { root: { className: 'w-full' } } }}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Checkbox inputId="remember" checked={remember} onChange={(e) => setRemember(e.checked ?? false)} />
                        <label htmlFor="remember">Remember me for 30 days</label>
                    </div>

                    <Button type="submit" label="Sign In" loading={loading} className="w-full" />
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
