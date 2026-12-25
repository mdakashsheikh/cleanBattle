import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import { formatMoney } from '@/utils/formatMoney';

const MAX = 9_999_999_999;

function toAmount(text: string) {
    const amount = Math.round(Number(text.replace(/[৳,\s]/g, '')) * 100) / 100;
    return /\d/.test(text) && amount >= 0 && amount <= MAX ? amount : null;
}

/** Bangla digits work too. */
const clean = (text: string) => text.replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6)).replace(/[^\d.,৳\s]/g, '');

const toText = (amount?: number | null) => (amount == null ? '' : formatMoney(amount));

interface MoneyInputProps {
    id: string;
    value?: number | null;
    onChange: (amount: number | null) => void;
    invalid?: boolean;
}

/** PrimeReact's InputNumber only sees typed keys, so it misses an amount filled in by the browser. */
const MoneyInput = ({ id, value, onChange, invalid }: MoneyInputProps) => {
    const [text, setText] = useState(() => toText(value));

    const change = (input: string) => {
        const next = clean(input);
        setText(next);
        onChange(toAmount(next));
    };

    return <InputText id={id} value={text} onChange={(e) => change(e.target.value)} onBlur={() => setText(toText(toAmount(text)))} inputMode="decimal" autoComplete="off" placeholder="৳0" invalid={invalid} />;
};

export default MoneyInput;
