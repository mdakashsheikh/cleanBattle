'use client';
import { useSearchParams } from 'next/navigation';
import { FilterMatchMode } from 'primereact/api';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import AddressList from '@/components/AddressList';
import ContactCell from '@/components/ContactCell';
import CustomerDetails from '@/components/CustomerDetails';
import CustomerDialog, { CustomerName, onCustomerRowClick } from '@/components/CustomerDialog';
import DialogFooter from '@/components/DialogFooter';
import FormField from '@/components/FormField';
import ColorDropdown from '@/components/managerPanel/ColorDropdown';
import CustomerFilters, { matchesFilters, type Filters } from '@/components/managerPanel/CustomerFilters';
import FollowUpCell from '@/components/managerPanel/FollowUpCell';
import { getRowColor } from '@/components/managerPanel/rowColors';
import TableSkeleton from '@/components/TableSkeleton';
import { tableProps } from '@/components/tableProps';
import JobForm from '@/components/teamWork/JobForm';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import { masterDataServices } from '@/services/masterData';
import { jobService, teamService } from '@/services/teams';
import type { CustomerInfo, FollowUp, JobPayload, Team } from '@/types';
import { createId } from '@/utils/createId';
import { FEEDBACKS, LEAD_STATUSES } from '@/utils/customerOptions';
import { getActiveNames } from '@/utils/getActiveNames';
import { toDayText } from '@/utils/workDay';

const toDate = (value: FollowUp['followDate']) => (value ? new Date(value) : null);

const ManagerPanel = ({ initialFilters }: { initialFilters: Filters }) => {
    const { toast, notifySuccess, notifyError } = useNotify();
    const [customers, setCustomers] = useState<CustomerInfo[] | null>(null);
    const [viewed, setViewed] = useState<CustomerInfo | null>(null);
    const [priorities, setPriorities] = useState<string[]>([]);
    const [potentials, setPotentials] = useState<string[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [services, setServices] = useState<string[]>([]);
    /** The customer a team is being sent to. */
    const [sendTo, setSendTo] = useState<CustomerInfo | null>(null);
    const [selected, setSelected] = useState<CustomerInfo | null>(null);
    const [follow, setFollow] = useState<FollowUp>({});
    const [leadStatus, setLeadStatus] = useState('');
    const [filters, setFilters] = useState(initialFilters);
    // The table ignores the first value of its `globalFilter` prop, but not of `filters`.
    const tableFilters = useMemo(() => ({ global: { value: filters.search, matchMode: FilterMatchMode.CONTAINS } }), [filters.search]);

    const visible = useMemo(() => customers?.filter((customer) => matchesFilters(customer, filters)), [customers, filters]);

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
        Promise.all([masterDataServices.priorityGroup.list(), masterDataServices.potentialCustomer.list(), masterDataServices.typeOfWork.list(), teamService.list()])
            .then(([priorityList, potentialList, serviceList, teamList]) => {
                setPriorities(getActiveNames(priorityList));
                setPotentials(getActiveNames(potentialList));
                setServices(getActiveNames(serviceList).map((name) => name.trim()));
                setTeams(teamList);
            })
            .catch(notifyError);
    }, [load, notifyError]);

    const openForm = (customer: CustomerInfo) => {
        setSelected(customer);
        setFollow(customer.follows[0] ?? {});
        setLeadStatus(customer.leadStatus ?? '');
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
            await customerInfoService.updateFollows(selected._id, [{ ...follow, id: follow.id ?? createId() }], leadStatus);
            closeForm();
            notifySuccess('Follow is Updated');
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const sendTeam = async (data: JobPayload) => {
        try {
            await jobService.create(data);
            setSendTo(null);
            notifySuccess('Team is Sent to Work');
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
                    value={visible}
                    rowClassName={(customer: CustomerInfo) => `cursor-pointer hover:brightness-97 ${getRowColor(customer) ?? ''}`}
                    onRowClick={onCustomerRowClick(setViewed)}
                    filters={tableFilters}
                    globalFilterFields={['name', 'phone', 'email', 'zone', 'category', 'details']}
                    currentPageReportTemplate="Showing {first} to {last} Out of {totalRecords} Customers"
                    emptyMessage={customers.length ? 'No customers match your search.' : 'Manager Panel is Empty.'}
                    header={<CustomerFilters customers={customers} filters={filters} onChange={setFilters} />}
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
                    <Column field="follows.0.followDate" header="Follow Up" headerClassName="whitespace-nowrap" sortable body={(customer: CustomerInfo) => <FollowUpCell follow={customer.follows[0]} />} />
                    <Column field="details" header="Details" bodyClassName="min-w-44" body={(customer: CustomerInfo) => <CustomerDetails customer={customer} />} />
                    <Column
                        header="Action"
                        body={(customer: CustomerInfo) => (
                            <div className="flex gap-2">
                                <Button icon="pi pi-pencil" rounded outlined className="bg-white" aria-label={`Edit ${customer.name}`} onClick={() => openForm(customer)} />
                                <Button icon="pi pi-send" rounded outlined className="bg-white" title="Send a team" aria-label={`Send a team to ${customer.name}`} onClick={() => setSendTo(customer)} />
                            </div>
                        )}
                    />
                </DataTable>
            ) : (
                <TableSkeleton />
            )}

            {sendTo && customers && <JobForm customer={sendTo} workDate={toDayText(new Date())} teams={teams} customers={customers} services={services} onSave={sendTeam} onClose={() => setSendTo(null)} />}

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

                <div className="grid gap-x-4 sm:grid-cols-2">
                    <FormField label="Status" htmlFor="leadStatus">
                        <Dropdown inputId="leadStatus" value={leadStatus || null} options={LEAD_STATUSES} onChange={(e) => setLeadStatus(e.value ?? '')} showClear placeholder="Select a Status" />
                    </FormField>
                    <FormField label="Row Color" htmlFor="color">
                        <ColorDropdown inputId="color" value={follow.color} onChange={(color) => updateFollow({ color })} placeholder="Select a Color" />
                    </FormField>
                </div>

                <FormField label="Feedback" htmlFor="feedback">
                    <Dropdown
                        value={null}
                        options={FEEDBACKS}
                        onChange={(e) => updateFollow({ feedback: [follow.feedback?.trim(), e.value].filter(Boolean).join('. ') })}
                        filter
                        placeholder="Add a common feedback"
                        aria-label="Add a common feedback"
                        className="mb-2"
                    />
                    <InputTextarea id="feedback" value={follow.feedback ?? ''} onChange={(e) => updateFollow({ feedback: e.target.value })} rows={3} />
                </FormField>
            </Dialog>
        </div>
    );
};

/** A notification links here with `?search=` or `?today=1`. The key starts again for each new link. */
const ManagerPanelFromUrl = () => {
    const params = useSearchParams();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return <ManagerPanel key={params.toString()} initialFilters={{ search: params.get('search') ?? '', days: params.has('today') ? [today, today] : null }} />;
};

export default function ManagerPanelPage() {
    return (
        <Suspense fallback={<TableSkeleton />}>
            <ManagerPanelFromUrl />
        </Suspense>
    );
}
