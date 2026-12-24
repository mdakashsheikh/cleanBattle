'use client';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';
import { useCallback, useEffect, useState } from 'react';
import AddressList from '@/components/AddressList';
import DialogFooter from '@/components/DialogFooter';
import FormField from '@/components/FormField';
import TableHeader from '@/components/TableHeader';
import TableSkeleton from '@/components/TableSkeleton';
import { tableProps } from '@/components/tableProps';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import { masterDataServices } from '@/services/masterData';
import type { CustomerInfo, FollowUp } from '@/types';
import { createId } from '@/utils/createId';
import { getActiveNames } from '@/utils/getActiveNames';

const toDate = (value: FollowUp['followDate']) => (value ? new Date(value) : null);

const ManagerPanelPage = () => {
    const { toast, notifySuccess, notifyError } = useNotify();
    const [customers, setCustomers] = useState<CustomerInfo[] | null>(null);
    const [priorities, setPriorities] = useState<string[]>([]);
    const [potentials, setPotentials] = useState<string[]>([]);
    const [selected, setSelected] = useState<CustomerInfo | null>(null);
    const [follow, setFollow] = useState<FollowUp>({});
    const [search, setSearch] = useState('');

    const load = useCallback(
        () =>
            customerInfoService
                .list()
                .then((list) => setCustomers(list.filter((customer) => customer.is_active === '1')))
                .catch(notifyError),
        [notifyError]
    );

    useEffect(() => {
        load();
        Promise.all([masterDataServices.priorityGroup.list(), masterDataServices.potentialCustomer.list()])
            .then(([priorityList, potentialList]) => {
                setPriorities(getActiveNames(priorityList));
                setPotentials(getActiveNames(potentialList));
            })
            .catch(notifyError);
    }, [load, notifyError]);

    const openForm = (customer: CustomerInfo) => {
        setSelected(customer);
        setFollow(customer.follows[0] ?? {});
    };

    const closeForm = () => setSelected(null);

    const updateFollow = (changes: FollowUp) => setFollow({ ...follow, ...changes });

    const selectAddress = (add1?: string) => {
        const address = selected?.address.find((item) => item.add === add1);
        updateFollow({ aid: address && String(address.id), add1 });
    };

    const save = async () => {
        if (!selected) return;

        try {
            // A customer has one follow up; saving replaces the previous one.
            await customerInfoService.updateFollows(selected._id, [{ ...follow, id: follow.id ?? createId() }]);
            closeForm();
            notifySuccess('Follow is Updated');
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const addresses = selected?.address.flatMap((item) => item.add || []) ?? [];

    return (
        <div className="card">
            <Toast ref={toast} />
            <h2 className="mt-0 mb-6">Manager Panel</h2>

            {customers ? (
                <DataTable
                    {...tableProps}
                    value={customers}
                    globalFilter={search}
                    globalFilterFields={['name', 'phone', 'email', 'zone', 'category', 'details']}
                    currentPageReportTemplate="Showing {first} to {last} Out of {totalRecords} Customers"
                    emptyMessage="Manager Panel is Empty."
                    header={<TableHeader onSearch={setSearch} />}
                >
                    <Column field="name" header="Name" sortable />
                    <Column field="phone" header="Phone" />
                    <Column field="email" header="Email" />
                    <Column header="Address" body={(customer: CustomerInfo) => <AddressList addresses={customer.address} />} />
                    <Column field="zone" header="Zone" />
                    <Column field="category" header="Category" />
                    <Column field="details" header="Details" />
                    <Column header="Action" body={(customer: CustomerInfo) => <Button icon="pi pi-pencil" severity="success" rounded aria-label="Edit" onClick={() => openForm(customer)} />} />
                </DataTable>
            ) : (
                <TableSkeleton />
            )}

            <Dialog visible={selected !== null} header="Follow Up" modal className="p-fluid w-[550px] max-w-[95vw]" footer={<DialogFooter onCancel={closeForm} onConfirm={save} />} onHide={closeForm}>
                <FormField label="Address" htmlFor="address">
                    <Dropdown inputId="address" value={follow.add1} options={addresses} onChange={(e) => selectAddress(e.value)} showClear placeholder="Select an address" />
                </FormField>

                <div className="grid gap-x-4 sm:grid-cols-2">
                    <FormField label="Follow Up Date" htmlFor="followDate">
                        <Calendar inputId="followDate" value={toDate(follow.followDate)} onChange={(e) => updateFollow({ followDate: e.value })} dateFormat="dd/mm/yy" placeholder="Select a Date" showIcon />
                    </FormField>
                    <FormField label="Phone Time" htmlFor="ptime">
                        <Calendar inputId="ptime" value={toDate(follow.ptime)} onChange={(e) => updateFollow({ ptime: e.value })} timeOnly hourFormat="12" />
                    </FormField>
                    <FormField label="Priority Group" htmlFor="priority">
                        <Dropdown inputId="priority" value={follow.priority} options={priorities} onChange={(e) => updateFollow({ priority: e.value })} showClear placeholder="Select a Priority" />
                    </FormField>
                    <FormField label="Potential Group" htmlFor="potential">
                        <Dropdown inputId="potential" value={follow.potential} options={potentials} onChange={(e) => updateFollow({ potential: e.value })} showClear placeholder="Select a Potential" />
                    </FormField>
                </div>

                <FormField label="Feedback" htmlFor="feedback">
                    <InputTextarea id="feedback" value={follow.feedback ?? ''} onChange={(e) => updateFollow({ feedback: e.target.value })} rows={3} />
                </FormField>
            </Dialog>
        </div>
    );
};

export default ManagerPanelPage;
