import { Button } from 'primereact/button';

interface DialogFooterProps {
    cancelLabel?: string;
    confirmLabel?: string;
    onCancel: () => void;
    onConfirm: () => void;
}

const DialogFooter = ({ cancelLabel = 'Cancel', confirmLabel = 'Save', onCancel, onConfirm }: DialogFooterProps) => (
    <>
        <Button label={cancelLabel} icon="pi pi-times" text onClick={onCancel} />
        <Button label={confirmLabel} icon="pi pi-check" text onClick={onConfirm} />
    </>
);

export default DialogFooter;
