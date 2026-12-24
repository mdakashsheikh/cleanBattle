'use client';
import { Toast } from 'primereact/toast';
import DashboardCard from '@/components/dashboard/DashboardCard';
import PasswordForm from '@/components/profile/PasswordForm';
import ProfileForm from '@/components/profile/ProfileForm';
import { useNotify } from '@/hooks/useNotify';
import { useAuth } from '@/layout/context/authcontext';

const ProfilePage = () => {
    const { admin, setAdmin } = useAuth();
    const { toast, notifySuccess, notifyError } = useNotify();
    const displayName = admin.name || 'Admin';

    return (
        <div className="flex flex-col gap-6">
            <Toast ref={toast} />

            <div className="flex items-center gap-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex size-18 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-3xl font-semibold text-white" aria-hidden>
                    {[...displayName][0].toUpperCase()}
                </div>
                <div className="min-w-0">
                    <h1 className="m-0 text-2xl font-semibold wrap-anywhere">{displayName}</h1>
                    <p className="m-0 wrap-anywhere text-gray-600">{admin.email}</p>
                    <p className="m-0 mt-1 text-sm text-gray-500">Admin since {new Date(admin.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <DashboardCard title="Profile details" subtitle="Your name and login email">
                    <ProfileForm
                        admin={admin}
                        onSaved={(saved) => {
                            setAdmin(saved);
                            notifySuccess('Profile is Updated');
                        }}
                        onError={notifyError}
                    />
                </DashboardCard>
                <DashboardCard title="Password" subtitle="A new password logs out all your other devices">
                    <PasswordForm onSaved={() => notifySuccess('Password is Changed')} onError={notifyError} />
                </DashboardCard>
            </div>
        </div>
    );
};

export default ProfilePage;
