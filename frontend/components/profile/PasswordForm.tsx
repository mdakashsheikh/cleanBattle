import { Button } from 'primereact/button';
import { useState } from 'react';
import PasswordField from '@/components/PasswordField';
import { authService } from '@/services/auth';

/** The API checks the same length. */
const MIN_LENGTH = 10;

const emptyForm = { current: '', next: '', repeat: '' };

interface PasswordFormProps {
    onSaved: () => void;
    onError: (error: unknown) => void;
}

const PasswordForm = ({ onSaved, onError }: PasswordFormProps) => {
    const [form, setForm] = useState(emptyForm);
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const errors = {
        current: !form.current && 'Current password is required.',
        next: form.next.length < MIN_LENGTH && `Use at least ${MIN_LENGTH} characters.`,
        repeat: form.repeat !== form.next && 'The passwords are not the same.'
    };

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        if (Object.values(errors).some(Boolean)) return;

        setSaving(true);
        try {
            await authService.changePassword(form.current, form.next);
            setForm(emptyForm);
            setSubmitted(false);
            onSaved();
        } catch (error) {
            onError(error);
        } finally {
            setSaving(false);
        }
    };

    const renderField = (field: keyof typeof emptyForm, label: string) => (
        <PasswordField id={`${field}Password`} label={label} value={form[field]} onChange={(value) => setForm({ ...form, [field]: value })} autoComplete={field === 'current' ? 'current-password' : 'new-password'} error={submitted && errors[field]} />
    );

    return (
        <form onSubmit={save} className="p-fluid">
            {renderField('current', 'Current password')}
            {renderField('next', 'New password')}
            {renderField('repeat', 'Repeat new password')}
            <Button type="submit" label="Change password" icon="pi pi-lock" loading={saving} className="sm:w-auto" />
        </form>
    );
};

export default PasswordForm;
