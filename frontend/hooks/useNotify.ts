import type { Toast } from 'primereact/toast';
import { useCallback, useRef } from 'react';
import { getErrorMessage } from '@/services/api';

/** Success and error messages. Render `<Toast ref={toast} />` on the page. */
export function useNotify() {
    const toast = useRef<Toast>(null);

    const notifySuccess = useCallback((detail: string) => {
        toast.current?.show({ severity: 'success', summary: 'Successful', detail, life: 3000 });
    }, []);

    const notifyError = useCallback((error: unknown) => {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: getErrorMessage(error), life: 5000 });
    }, []);

    return { toast, notifySuccess, notifyError };
}
