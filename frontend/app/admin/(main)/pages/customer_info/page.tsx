'use client';
import { useSearchParams } from 'next/navigation';
import { FilterMatchMode } from 'primereact/api';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import AddressList from '@/components/AddressList';
import DialogFooter from '@/components/DialogFooter';
import FormField from '@/components/FormField';
import StatusToggle from '@/components/StatusToggle';
import TableHeader from '@/components/TableHeader';
import TableSkeleton from '@/components/TableSkeleton';
import { tableProps } from '@/components/tableProps';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import { masterDataServices } from '@/services/masterData';
import type { ActiveStatus, CustomerInfo, CustomerInfoPayload } from '@/types';
import { createId } from '@/utils/createId';
import { getActiveNames } from '@/utils/getActiveNames';

type TextField = 'name' | 'phone' | 'email' | 'whatsapp' | 'details';

const createEmptyForm = (): CustomerInfoPayload => ({
    zone: '',
    category: '',
    name: '',
    address: [{ id: createId(), add: '' }],
    asset: [''],
    phone: '',
    email: '',
    whatsapp: '',
    details: ''
});

const toForm = ({ zone, category, name, address, asset, phone, email, whatsapp, details }: CustomerInfo): CustomerInfoPayload => ({
    zone,
    category,
    name,
    address,
    asset,
    phone: phone ?? '',
    email: email ?? '',
    whatsapp: whatsapp ?? '',
    details: details ?? ''
});

const CustomerInfoTable = ({ initialSearch }: { initialSearch: string }) => {
    const { toast, notifySuccess, notifyError } = useNotify();
    const [customers, setCustomers] = useState<CustomerInfo[] | null>(null);
    const [zones, setZones] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(createEmptyForm);
    const [formVisible, setFormVisible] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [search, setSearch] = useState(initialSearch);
    // The table ignores the first value of its `globalFilter` prop, but not of `filters`.
    const filters = useMemo(() => ({ global: { value: search, matchMode: FilterMatchMode.CONTAINS } }), [search]);

    const load = useCallback(() => customerInfoService.list().then(setCustomers).catch(notifyError), [notifyError]);

    useEffect(() => {
        load();
        Promise.all([masterDataServices.zone.list(), masterDataServices.category.list()])
            .then(([zoneList, categoryList]) => {
                setZones(getActiveNames(zoneList));
                setCategories(getActiveNames(categoryList));
            })
            .catch(notifyError);
    }, [load, notifyError]);

    const openForm = (customer?: CustomerInfo) => {
        setEditingId(customer?._id ?? null);
        setForm(customer ? toForm(customer) : createEmptyForm());
        setSubmitted(false);
        setFormVisible(true);
    };

    const updateForm = (changes: Partial<CustomerInfoPayload>) => setForm({ ...form, ...changes });

    const save = async () => {
        setSubmitted(true);
        if (!form.zone || !form.category || !form.name) return;

        try {
            await (editingId ? customerInfoService.update(editingId, form) : customerInfoService.create(form));
            setFormVisible(false);
            notifySuccess(editingId ? 'Information is Updated' : 'New Information is Created');
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const toggle = async (id: string, status: ActiveStatus) => {
        try {
            await customerInfoService.toggle(id, status);
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const renderDropdown = (field: 'zone' | 'category', label: string, names: string[]) => {
        const missing = submitted && !form[field];
        // Keep showing the saved value when it was renamed or made inactive.
        const options = form[field] && !names.includes(form[field]) ? [form[field], ...names] : names;

        return (
            <FormField label={label} htmlFor={field} error={missing && `${label} is required.`}>
                <Dropdown inputId={field} value={form[field]} options={options} onChange={(e) => updateForm({ [field]: e.value ?? '' })} showClear placeholder={`Select a ${label}`} invalid={missing} />
            </FormField>
        );
    };

    const renderText = (field: TextField, label: string, required = false) => {
        const missing = submitted && required && !form[field];

        return (
            <FormField label={label} htmlFor={field} error={missing && `${label} is required.`}>
                <InputText id={field} value={form[field]} onChange={(e) => updateForm({ [field]: e.target.value })} required={required} invalid={missing} />
            </FormField>
        );
    };

    return (
        <div className="card">
            <Toast ref={toast} />
            <h2 className="mt-0 mb-6">Customer Information</h2>

            {customers ? (
                <DataTable
                    {...tableProps}
                    value={customers}
                    filters={filters}
                    globalFilterFields={['name', 'phone', 'email', 'zone', 'category', 'details']}
                    currentPageReportTemplate="Showing {first} to {last} Out of {totalRecords} Customers"
                    emptyMessage="Customer Information is Empty."
                    header={<TableHeader search={initialSearch} onSearch={setSearch} addLabel="Add Information" onAdd={() => openForm()} />}
                >
                    <Column field="name" header="Name" sortable />
                    <Column field="phone" header="Phone" />
                    <Column field="email" header="Email" />
                    <Column header="Address" body={(customer: CustomerInfo) => <AddressList addresses={customer.address} />} />
                    <Column field="zone" header="Zone" />
                    <Column field="category" header="Category" />
                    <Column field="details" header="Details" />
                    <Column header="Status" body={(customer: CustomerInfo) => <StatusToggle status={customer.is_active} onChange={(status) => toggle(customer._id, status)} />} />
                    <Column header="Action" body={(customer: CustomerInfo) => <Button icon="pi pi-pencil" severity="success" rounded aria-label="Edit" onClick={() => openForm(customer)} />} />
                </DataTable>
            ) : (
                <TableSkeleton />
            )}

            <Dialog
                visible={formVisible}
                header={editingId ? 'Edit Information' : 'Add Information'}
                modal
                className="p-fluid w-[550px] max-w-[95vw]"
                footer={<DialogFooter onCancel={() => setFormVisible(false)} onConfirm={save} />}
                onHide={() => setFormVisible(false)}
            >
                <div className="grid gap-x-4 sm:grid-cols-2">
                    {renderDropdown('zone', 'Zone', zones)}
                    {renderDropdown('category', 'Category', categories)}
                    {renderText('name', 'Name', true)}
                    {renderText('phone', 'Phone')}
                    {renderText('email', 'Email')}
                    {renderText('whatsapp', "What's App")}
                </div>

                {form.address.map((address, i) => (
                    <FormField key={address.id} label="Address" htmlFor={`address-${i}`}>
                        <InputText id={`address-${i}`} value={address.add ?? ''} onChange={(e) => updateForm({ address: form.address.map((item, index) => (index === i ? { ...item, add: e.target.value } : item)) })} />
                    </FormField>
                ))}
                <Button label="Add" icon="pi pi-plus" className="mb-4 w-40" onClick={() => updateForm({ address: [...form.address, { id: createId(), add: '' }] })} />

                {form.asset.map((asset, i) => (
                    <FormField key={i} label="Asset" htmlFor={`asset-${i}`}>
                        <InputText id={`asset-${i}`} value={asset} onChange={(e) => updateForm({ asset: form.asset.map((item, index) => (index === i ? e.target.value : item)) })} />
                    </FormField>
                ))}
                <Button label="Add" icon="pi pi-plus" className="mb-4 w-40" onClick={() => updateForm({ asset: [...form.asset, ''] })} />

                {renderText('details', 'Details')}
            </Dialog>
        </div>
    );
};

/** A notification links here with `?search=`. The key reloads the list for each new search. */
const CustomerInfoFromUrl = () => {
    const search = useSearchParams().get('search') ?? '';
    return <CustomerInfoTable key={search} initialSearch={search} />;
};

export default function CustomerInfoPage() {
    return (
        <Suspense fallback={<TableSkeleton />}>
            <CustomerInfoFromUrl />
        </Suspense>
    );
}
