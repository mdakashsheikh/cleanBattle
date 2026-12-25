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
import ContactCell from '@/components/ContactCell';
import CustomerDetails from '@/components/CustomerDetails';
import CustomerDialog, { CustomerName, onCustomerRowClick } from '@/components/CustomerDialog';
import DialogFooter from '@/components/DialogFooter';
import FormField from '@/components/FormField';
import MoneyInput from '@/components/MoneyInput';
import StatusToggle from '@/components/StatusToggle';
import CustomerFilters, { matchesFilters, type Filters } from '@/components/managerPanel/CustomerFilters';
import TableSkeleton from '@/components/TableSkeleton';
import { tableProps } from '@/components/tableProps';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import { masterDataServices } from '@/services/masterData';
import type { ActiveStatus, CustomerInfo, CustomerInfoPayload } from '@/types';
import { createId } from '@/utils/createId';
import { getCustomerOptions, LEAD_STATUSES, mergeOptions } from '@/utils/customerOptions';
import { getActiveNames } from '@/utils/getActiveNames';

type TextField = 'name' | 'phone' | 'email' | 'whatsapp' | 'details' | 'source' | 'building' | 'tank' | 'contactDates';

const createEmptyForm = (): CustomerInfoPayload => ({
    zone: '',
    category: '',
    name: '',
    address: [{ id: createId(), add: '' }],
    asset: [''],
    phone: '',
    email: '',
    whatsapp: '',
    details: '',
    source: '',
    building: '',
    tank: '',
    leadStatus: '',
    contactDates: '',
    quotedPrice: null
});

const toForm = ({ zone, category, name, address, asset, phone, email, whatsapp, details, source, building, tank, leadStatus, contactDates, quotedPrice }: CustomerInfo): CustomerInfoPayload => ({
    zone,
    category,
    name,
    address,
    asset,
    phone: phone ?? '',
    email: email ?? '',
    whatsapp: whatsapp ?? '',
    details: details ?? '',
    source: source ?? '',
    building: building ?? '',
    tank: tank ?? '',
    leadStatus: leadStatus ?? '',
    contactDates: contactDates ?? '',
    quotedPrice
});

const CustomerInfoTable = ({ initialSearch }: { initialSearch: string }) => {
    const { toast, notifySuccess, notifyError } = useNotify();
    const [customers, setCustomers] = useState<CustomerInfo[] | null>(null);
    const [viewed, setViewed] = useState<CustomerInfo | null>(null);
    const [zones, setZones] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(createEmptyForm);
    const [formVisible, setFormVisible] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [sources, setSources] = useState<string[]>([]);
    const [filters, setFilters] = useState<Filters>({ search: initialSearch });
    // The table ignores the first value of its `globalFilter` prop, but not of `filters`.
    const tableFilters = useMemo(() => ({ global: { value: filters.search, matchMode: FilterMatchMode.CONTAINS } }), [filters.search]);
    const visible = useMemo(() => customers?.filter((customer) => matchesFilters(customer, filters)), [customers, filters]);
    const used = useMemo(() => getCustomerOptions(customers ?? []), [customers]);

    const load = useCallback(() => customerInfoService.list().then(setCustomers).catch(notifyError), [notifyError]);

    useEffect(() => {
        load();
        Promise.all([masterDataServices.zone.list(), masterDataServices.category.list(), masterDataServices.dataSource.list()])
            .then(([zoneList, categoryList, sourceList]) => {
                setZones(getActiveNames(zoneList));
                setCategories(getActiveNames(categoryList));
                setSources(getActiveNames(sourceList));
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
                <Dropdown inputId={field} value={form[field]} options={options} onChange={(e) => updateForm({ [field]: e.value ?? '' })} filter={options.length > 12} showClear placeholder={`Select a ${label}`} invalid={missing} />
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

    /** Offers the values used before, and also takes a new one. */
    const renderEditable = (field: TextField, label: string, options: string[]) => (
        <FormField label={label} htmlFor={field}>
            <Dropdown inputId={field} value={form[field]} options={options} onChange={(e) => updateForm({ [field]: e.value ?? '' })} editable placeholder="Select or type" emptyMessage="Type a value" />
        </FormField>
    );

    return (
        <div className="card">
            <Toast ref={toast} />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0">Customer Information</h2>
                <Button label="Add Information" icon="pi pi-plus" onClick={() => openForm()} />
            </div>

            {customers ? (
                <DataTable
                    {...tableProps}
                    value={visible}
                    rowClassName={() => 'cursor-pointer hover:brightness-97'}
                    onRowClick={onCustomerRowClick(setViewed)}
                    filters={tableFilters}
                    globalFilterFields={['name', 'phone', 'email', 'zone', 'category', 'details']}
                    currentPageReportTemplate="Showing {first} to {last} Out of {totalRecords} Customers"
                    emptyMessage={customers.length ? 'No customers match your search.' : 'Customer Information is Empty.'}
                    header={<CustomerFilters customers={customers} filters={filters} onChange={setFilters} showActive />}
                >
                    <Column field="name" header="Name" sortable bodyClassName="min-w-28" body={(customer: CustomerInfo) => <CustomerName customer={customer} onOpen={setViewed} />} />
                    <Column header="Contact" body={(customer: CustomerInfo) => <ContactCell customer={customer} />} />
                    <Column header="Address" bodyClassName="min-w-36 wrap-anywhere" body={(customer: CustomerInfo) => <AddressList addresses={customer.address} />} />
                    <Column
                        header="Zone"
                        body={({ zone, category }: CustomerInfo) => (
                            <>
                                <div>{zone}</div>
                                <div className="text-sm">{category}</div>
                            </>
                        )}
                    />
                    <Column field="details" header="Details" bodyClassName="min-w-40" body={(customer: CustomerInfo) => <CustomerDetails customer={customer} />} />
                    <Column header="Status" body={(customer: CustomerInfo) => <StatusToggle status={customer.is_active} onChange={(status) => toggle(customer._id, status)} />} />
                    <Column header="Action" body={(customer: CustomerInfo) => <Button icon="pi pi-pencil" severity="success" rounded aria-label="Edit" onClick={() => openForm(customer)} />} />
                </DataTable>
            ) : (
                <TableSkeleton />
            )}

            {viewed && (
                <CustomerDialog
                    customer={viewed}
                    onEdit={() => {
                        setViewed(null);
                        openForm(viewed);
                    }}
                    onClose={() => setViewed(null)}
                />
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
                    {renderDropdown('zone', 'Zone', mergeOptions(zones, used.zones).sort())}
                    {renderDropdown('category', 'Category', mergeOptions(categories, used.categories))}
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
                        <Dropdown
                            inputId={`asset-${i}`}
                            value={asset}
                            options={used.assets}
                            onChange={(e) => updateForm({ asset: form.asset.map((item, index) => (index === i ? e.value ?? '' : item)) })}
                            editable
                            placeholder="Select or type"
                            emptyMessage="Type a value"
                        />
                    </FormField>
                ))}
                <Button label="Add" icon="pi pi-plus" className="mb-4 w-40" onClick={() => updateForm({ asset: [...form.asset, ''] })} />

                <div className="grid gap-x-4 sm:grid-cols-2">
                    <FormField label="Status" htmlFor="leadStatus">
                        <Dropdown inputId="leadStatus" value={form.leadStatus || null} options={LEAD_STATUSES} onChange={(e) => updateForm({ leadStatus: e.value ?? '' })} showClear placeholder="Select a Status" />
                    </FormField>
                    <FormField label="Quoted Price" htmlFor="quotedPrice">
                        <MoneyInput id="quotedPrice" value={form.quotedPrice} onChange={(quotedPrice) => updateForm({ quotedPrice })} />
                    </FormField>
                    {renderEditable('building', 'Building (floors and flats)', used.buildings)}
                    {renderEditable('tank', 'Water Tank', used.tanks)}
                    {renderEditable('source', 'Source', mergeOptions(used.sources, sources))}
                    {renderText('contactDates', 'Called On')}
                </div>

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
