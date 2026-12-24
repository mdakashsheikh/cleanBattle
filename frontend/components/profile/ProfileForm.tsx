import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import FormField from '@/components/FormField';
import PasswordField from '@/components/PasswordField';
import { authService } from '@/services/auth';
import type { Admin } from '@/types';

interface ProfileFormProps {
    admin: Admin;
    onSaved: (admin: Admin) => void;
    onError: (error: unknown) => void;
}

const ProfileForm = ({ admin, onSaved, onError }: ProfileFormProps) => {
    const [name, setName] = useState(admin.name);
    const [email, setEmail] = useState(admin.email);
    const [currentPassword, setCurrentPassword] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const emailChanged = email.trim().toLowerCase() !== admin.email;
    const passwordMissing = emailChanged && !currentPassword;

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        if (passwordMissing) return;

        setSaving(true);
        try {
            const saved = await authService.updateProfile({ name, email, currentPassword: emailChanged ? currentPassword : undefined });
            setName(saved.name);
            setEmail(saved.email);
            setCurrentPassword('');
            setSubmitted(false);
            onSaved(saved);
        } catch (error) {
            onError(error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={save} className="p-fluid">
            <FormField label="Name" htmlFor="name">
                <InputText id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" />
            </FormField>
            <FormField label="Email" htmlFor="email">
                <InputText id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            </FormField>
            {emailChanged && (
                <>
                    <p className="mt-0 mb-4 text-sm text-gray-600">You log in with this email. Enter your password to change it.</p>
                    <PasswordField id="emailPassword" label="Current password" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" error={submitted && passwordMissing && 'Current password is required.'} />
                </>
            )}
            <Button type="submit" label="Save" icon="pi pi-check" loading={saving} className="sm:w-auto" />
        </form>
    );
};

export default ProfileForm;
