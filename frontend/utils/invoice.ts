import { contact } from '@/landing/contact';
import type { Payment } from '@/types';
import { formatMoney } from './formatMoney';
import { toDayText } from './workDay';

/** For example "INV-20261225-00001". Uses the day it was saved, because the payment date can be edited. */
export const getInvoiceNumber = ({ invoiceNo, createdAt }: Payment) => `INV-${toDayText(new Date(createdAt)).replaceAll('-', '')}-${String(invoiceNo).padStart(5, '0')}`;

export const formatInvoiceDate = ({ paidAt }: Payment) => new Date(paidAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** WhatsApp needs the country code and digits only. Numbers without a code are from Bangladesh. */
export function toWhatsAppNumber(phone: string | null) {
    // A customer can have more than one number, separated by commas.
    const first = phone?.split(/[,/]/)[0].trim() ?? '';
    const digits = first.replace(/\D/g, '');
    if (first.startsWith('+')) return digits;
    if (digits.startsWith('00')) return digits.slice(2);
    if (/^01\d{9}$/.test(digits)) return `88${digits}`;
    return /^8801\d{9}$/.test(digits) ? digits : '';
}

export function getInvoiceMessage(payment: Payment) {
    const { customer, service, amount } = payment;

    return [
        `Dear ${customer.name || 'customer'},`,
        `We have received your payment of *${formatMoney(amount)}*. Thank you!`,
        '',
        `Invoice: ${getInvoiceNumber(payment)}`,
        `Date: ${formatInvoiceDate(payment)}`,
        service && `Service: ${service}`,
        '',
        ['CleanBattle', contact.phone].filter(Boolean).join(' · ')
    ]
        .filter((line) => typeof line === 'string')
        .join('\n');
}

/** Without a number WhatsApp lets you choose the chat. */
export const getWhatsAppLink = (payment: Payment) => `https://wa.me/${toWhatsAppNumber(payment.customer.whatsapp) || toWhatsAppNumber(payment.customer.phone)}?text=${encodeURIComponent(getInvoiceMessage(payment))}`;

export interface InvoiceFiles {
    pdf: File;
    image: Blob;
}

/** Made from a picture of the invoice, so Bangla names look right too. */
export async function createInvoiceFiles(element: HTMLElement, name: string): Promise<InvoiceFiles> {
    // Only loaded when an invoice is opened.
    const [{ toCanvas }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')]);
    const canvas = await toCanvas(element, { pixelRatio: 2.5, backgroundColor: '#ffffff' });

    const image = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/png'));

    // A5, or longer when there is more text.
    const width = 148;
    const height = (canvas.height / canvas.width) * width;
    const pdf = new jsPDF({ unit: 'mm', format: [width, height] });
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, width, height);

    return { pdf: new File([pdf.output('blob')], `${name}.pdf`, { type: 'application/pdf' }), image };
}
