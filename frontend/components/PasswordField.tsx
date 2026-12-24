import { Password } from 'primereact/password';
import FormField from './FormField';

interface PasswordFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete: 'current-password' | 'new-password';
    error?: string | false;
}

const PasswordField = ({ id, label, value, onChange, autoComplete, error }: PasswordFieldProps) => (
    <FormField label={label} htmlFor={id} error={error}>
        <Password inputId={id} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} toggleMask feedback={false} invalid={Boolean(error)} />
    </FormField>
);

export default PasswordField;
