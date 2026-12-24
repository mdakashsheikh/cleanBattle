'use client';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { useCallback, useEffect, useState } from 'react';
import { useNotify } from '@/hooks/useNotify';
import { masterDataServices, type MasterDataResource } from '@/services/masterData';
import type { ActiveStatus, MasterData } from '@/types';
import DialogFooter from './DialogFooter';
import FormField from './FormField';
import StatusToggle from './StatusToggle';
import TableHeader from './TableHeader';
import TableSkeleton from './TableSkeleton';
import { tableProps } from './tableProps';

interface MasterDataPageProps {
    resource: MasterDataResource;
    /** What one record is called, as in "Add Zone". */
    label: string;
    title?: string;
    nameLabel?: string;
    requireDetails?: boolean;
    hasBasePrice?: boolean;
}

const emptyForm = { id: '', name: '', details: '', basePrice: '' };

/** List, add, edit, delete and activate the records of one master data table. */
const MasterDataPage = ({ resource, label, title = label, nameLabel = label, requireDetails = false, hasBasePrice = false }: MasterDataPageProps) => {
    const service = masterDataServices[resource];
    const { toast, notifySuccess, notifyError } = useNotify();
    const [records, setRecords] = useState<MasterData[] | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [formVisible, setFormVisible] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [toDelete, setToDelete] = useState<MasterData | null>(null);
    const [search, setSearch] = useState('');

    const load = useCallback(() => service.list().then(setRecords).catch(notifyError), [service, notifyError]);

    useEffect(() => {
        load();
    }, [load]);

    const openForm = (record?: MasterData) => {
        setForm(record ? { id: record._id, name: record.name, details: record.details ?? '', basePrice: String(record.basePrice ?? '') } : emptyForm);
        setSubmitted(false);
        setFormVisible(true);
    };

    const save = async () => {
        setSubmitted(true);

        const { id, name, details, basePrice } = form;
        if (!name || (requireDetails && !details) || (hasBasePrice && !basePrice)) return;

        const data = { name, details, ...(hasBasePrice && { basePrice }) };
        try {
            await (id ? service.update(id, data) : service.create(data));
            setFormVisible(false);
            notifySuccess(id ? `${label} is Updated` : `New ${label} is Created`);
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const remove = async () => {
        if (!toDelete) return;

        try {
            await service.remove(toDelete._id);
            setToDelete(null);
            notifySuccess(`${label} is Deleted`);
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const toggle = async (id: string, status: ActiveStatus) => {
        try {
            await service.toggle(id, status);
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const renderInput = (field: 'name' | 'details' | 'basePrice', fieldLabel: string, required: boolean) => {
        const missing = submitted && required && !form[field];

        return (
            <FormField label={fieldLabel} htmlFor={field} error={missing && `${fieldLabel} is required.`}>
                <InputText id={field} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} required={required} autoFocus={field === 'name'} invalid={missing} />
            </FormField>
        );
    };

    return (
        <div className="card">
            <Toast ref={toast} />
            <h2 className="mt-0 mb-6">{title}</h2>

            {records ? (
                <DataTable
                    {...tableProps}
                    value={records}
                    globalFilter={search}
                    globalFilterFields={['name', 'details', 'basePrice']}
                    currentPageReportTemplate={`Showing {first} to {last} Out of {totalRecords} ${label}`}
                    emptyMessage={`${label} is Empty.`}
                    header={<TableHeader onSearch={setSearch} addLabel={`Add ${label}`} onAdd={() => openForm()} />}
                >
                    <Column field="name" header={nameLabel} sortable className="min-w-40" />
                    {hasBasePrice && <Column field="basePrice" header="Base Price" sortable className="min-w-40" />}
                    <Column field="details" header="Details" className="min-w-60" />
                    <Column header="Status" body={(record: MasterData) => <StatusToggle status={record.is_active} onChange={(status) => toggle(record._id, status)} />} />
                    <Column
                        header="Action"
                        body={(record: MasterData) => (
                            <div className="flex gap-2">
                                <Button icon="pi pi-pencil" severity="success" rounded aria-label="Edit" onClick={() => openForm(record)} />
                                <Button icon="pi pi-trash" severity="warning" rounded aria-label="Delete" onClick={() => setToDelete(record)} />
                            </div>
                        )}
                    />
                </DataTable>
            ) : (
                <TableSkeleton />
            )}

            <Dialog
                visible={formVisible}
                header={`${form.id ? 'Edit' : 'Add'} ${label}`}
                modal
                className="p-fluid w-[450px] max-w-[95vw]"
                footer={<DialogFooter onCancel={() => setFormVisible(false)} onConfirm={save} />}
                onHide={() => setFormVisible(false)}
            >
                {renderInput('name', nameLabel, true)}
                {hasBasePrice && renderInput('basePrice', 'Base Price', true)}
                {renderInput('details', 'Details', requireDetails)}
            </Dialog>

            <Dialog
                visible={toDelete !== null}
                header="Confirm"
                modal
                className="w-[450px] max-w-[95vw]"
                footer={<DialogFooter cancelLabel="No" confirmLabel="Yes" onCancel={() => setToDelete(null)} onConfirm={remove} />}
                onHide={() => setToDelete(null)}
            >
                <div className="flex items-center justify-center gap-4">
                    <i className="pi pi-exclamation-triangle text-3xl" />
                    <span>
                        Are you sure you want to delete <b>{toDelete?.name}</b>?
                    </span>
                </div>
            </Dialog>
        </div>
    );
};

export default MasterDataPage;
