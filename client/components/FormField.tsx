interface FormFieldProps {
    label: string;
    htmlFor: string;
    /** Shown below the input, for example when a required value is missing. */
    error?: string | false;
    children: React.ReactNode;
}

const FormField = ({ label, htmlFor, error, children }: FormFieldProps) => (
    <div className="mb-4 min-w-0">
        <label htmlFor={htmlFor} className="mb-2 inline-block">
            {label}
        </label>
        {children}
        {error && <small className="p-error">{error}</small>}
    </div>
);

export default FormField;
