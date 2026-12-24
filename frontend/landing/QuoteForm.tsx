'use client';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { quoteRequestService } from '@/services/quoteRequest';
import type { QuoteOptions, QuoteRequest } from '@/types';
import type { LandingContent } from './content';

const emptyForm: QuoteRequest = { name: '', phone: '', zone: '', category: '', service: '', address: '', message: '' };

/** The API checks the same rule. */
const PHONE_PATTERN = '\\+?[0-9][0-9 \\-]{6,18}';

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-ink placeholder:text-slate-500 focus:border-navy focus:outline-2 focus:outline-navy';

const QuoteForm = ({ text }: { text: LandingContent['form'] }) => {
    const [options, setOptions] = useState<QuoteOptions | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
    const [error, setError] = useState('');

    useEffect(() => {
        quoteRequestService
            .options()
            .then(setOptions)
            .catch(() => setError(text.unavailable));
    }, [text]);

    const send = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setStatus('sending');

        try {
            await quoteRequestService.send(form);
            setForm(emptyForm);
            setStatus('sent');
        } catch (sendError) {
            const code = axios.isAxiosError(sendError) ? sendError.response?.status : undefined;
            setError(code === 429 ? text.tooMany : code === 400 ? text.failed : text.unavailable);
            setStatus('idle');
        }
    };

    if (status === 'sent') {
        return (
            <div role="status" className="flex flex-col items-start gap-3 rounded-2xl bg-white p-8 text-ink">
                <svg viewBox="0 0 48 48" className="size-14" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M24 4c9 11 14 18 14 25a14 14 0 0 1-28 0C10 22 15 15 24 4z" className="fill-sky" />
                    <path d="m17 29 5 5 9-10" stroke="#fff" />
                </svg>
                <h3 className="text-2xl font-bold">{text.successTitle}</h3>
                <p>{text.successText}</p>
                <button type="button" onClick={() => setStatus('idle')} className="mt-2 cursor-pointer font-semibold text-navy underline underline-offset-4">
                    {text.again}
                </button>
            </div>
        );
    }

    const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value });

    const renderLabel = (name: keyof QuoteRequest, optional = false) => (
        <label htmlFor={name} className="mb-1.5 block font-medium">
            {text[name]}
            {optional && <span className="font-normal text-slate-600"> ({text.optional})</span>}
        </label>
    );

    const renderSelect = (name: 'zone' | 'category' | 'service', names: string[] = []) => (
        <div>
            {renderLabel(name)}
            <div className="relative">
                <select id={name} name={name} required disabled={!options} value={form[name]} onChange={change} className={`${inputClass} appearance-none pr-11`}>
                    <option value="">{text.choose}</option>
                    {names.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                    {!names.includes('Other') && <option value="Other">{text.other}</option>}
                </select>
                <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </div>
        </div>
    );

    return (
        <form onSubmit={send} className="grid gap-5 rounded-2xl bg-white p-6 text-ink sm:grid-cols-2 sm:p-8">
            <div>
                {renderLabel('name')}
                <input id="name" name="name" required maxLength={100} autoComplete="name" value={form.name} onChange={change} className={inputClass} />
            </div>
            <div>
                {renderLabel('phone')}
                <input id="phone" name="phone" type="tel" required pattern={PHONE_PATTERN} title={text.phoneHint} placeholder={text.phoneHint} autoComplete="tel" value={form.phone} onChange={change} className={inputClass} />
            </div>
            <div className="sm:col-span-2">{renderSelect('service', options?.services)}</div>
            {renderSelect('zone', options?.zones)}
            {renderSelect('category', options?.categories)}
            <div className="sm:col-span-2">
                {renderLabel('address', true)}
                <input id="address" name="address" maxLength={200} autoComplete="street-address" value={form.address} onChange={change} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
                {renderLabel('message', true)}
                <textarea id="message" name="message" rows={3} maxLength={1000} value={form.message} onChange={change} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
                {error && (
                    <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-red-800">
                        {error}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={status === 'sending' || !options}
                    className="w-full cursor-pointer rounded-lg bg-navy px-6 py-3.5 text-lg font-semibold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {status === 'sending' ? text.sending : text.submit}
                </button>
            </div>
        </form>
    );
};

export default QuoteForm;
