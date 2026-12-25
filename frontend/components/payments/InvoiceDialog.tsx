import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { useEffect, useState } from 'react';
import type { Payment } from '@/types';
import { createInvoiceFiles, getInvoiceMessage, getInvoiceNumber, getWhatsAppLink, type InvoiceFiles } from '@/utils/invoice';
import Invoice from './Invoice';

interface InvoiceDialogProps {
    payment: Payment;
    onSuccess: (message: string) => void;
    onError: (error: unknown) => void;
    onClose: () => void;
}

const download = (file: File) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

const InvoiceDialog = ({ payment, onSuccess, onError, onClose }: InvoiceDialogProps) => {
    // State, not a ref: the dialog adds its content after the first render.
    const [paper, setPaper] = useState<HTMLDivElement | null>(null);
    // Made before a button is clicked: browsers only allow sharing right after a click.
    const [files, setFiles] = useState<InvoiceFiles | null>(null);
    const number = getInvoiceNumber(payment);

    useEffect(() => {
        let isOpen = true;
        if (paper) {
            createInvoiceFiles(paper, `CleanBattle-${number}`)
                .then((result) => isOpen && setFiles(result))
                .catch((error) => isOpen && onError(error));
        }
        return () => {
            isOpen = false;
        };
    }, [paper, number, onError]);

    const canShare = files !== null && !!navigator.canShare?.({ files: [files.pdf] });

    const share = async () => {
        if (!files) return;
        try {
            await navigator.share({ files: [files.pdf], title: number, text: getInvoiceMessage(payment) });
        } catch (error) {
            // Closing the share menu is not an error.
            if (!(error instanceof DOMException && error.name === 'AbortError')) onError(error);
        }
    };

    const copyImage = async () => {
        if (!files) return;
        try {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': files.image })]);
            onSuccess('Invoice is copied. Paste it in the chat.');
        } catch (error) {
            onError(error);
        }
    };

    return (
        <Dialog
            visible
            header={`Invoice ${number}`}
            modal
            className="w-[606px] max-w-[95vw]"
            onHide={onClose}
            footer={
                <div className="flex flex-wrap justify-end gap-2 pt-4 [&>*]:m-0">
                    <Button label="Download PDF" icon="pi pi-download" outlined disabled={!files} onClick={() => files && download(files.pdf)} />
                    <Button label="Copy image" icon="pi pi-copy" outlined disabled={!files} onClick={copyImage} />
                    {canShare && <Button label="Share PDF" icon="pi pi-share-alt" outlined onClick={share} />}
                    <a href={getWhatsAppLink(payment)} target="_blank" rel="noopener noreferrer" className="p-button p-button-success font-bold no-underline">
                        <i className="pi pi-whatsapp mr-2" aria-hidden />
                        WhatsApp
                    </a>
                </div>
            }
        >
            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <Invoice payment={payment} ref={setPaper} />
            </div>
        </Dialog>
    );
};

export default InvoiceDialog;
