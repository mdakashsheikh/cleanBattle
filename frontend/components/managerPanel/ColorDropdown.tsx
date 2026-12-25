import { Dropdown } from 'primereact/dropdown';
import type { RowColor } from '@/types';
import { PICKED_STYLES } from './rowColors';

const OPTIONS = (Object.keys(PICKED_STYLES) as RowColor[]).map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

const renderOption = ({ value, label }: (typeof OPTIONS)[number]) => (
    <div className="flex items-center gap-2">
        <i className={`size-3 shrink-0 rounded-full ${PICKED_STYLES[value].dot}`} aria-hidden />
        {label}
    </div>
);

interface ColorDropdownProps {
    value?: RowColor;
    onChange: (value?: RowColor) => void;
    placeholder: string;
    inputId?: string;
    className?: string;
}

const ColorDropdown = ({ onChange, ...props }: ColorDropdownProps) => (
    <Dropdown {...props} aria-label={props.placeholder} options={OPTIONS} onChange={(e) => onChange(e.value)} itemTemplate={renderOption} valueTemplate={(option, { placeholder }) => (option ? renderOption(option) : placeholder)} showClear />
);

export default ColorDropdown;
