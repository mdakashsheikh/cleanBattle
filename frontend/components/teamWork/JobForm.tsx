import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import DialogFooter from '@/components/DialogFooter';
import FormField from '@/components/FormField';
import type { CustomerInfo, Job, JobPayload, JobStatus, Team } from '@/types';
import { formatVisit, fromDayText, START_TIMES, toDayText } from '@/utils/workDay';

export const JOB_STATUSES: Record<JobStatus, { label: string; badge: string }> = {
    planned: { label: 'Planned', badge: 'bg-amber-100 text-amber-800' },
    done: { label: 'Done', badge: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Cancelled', badge: 'bg-gray-200 text-gray-700' }
};

const STATUS_OPTIONS = (Object.keys(JOB_STATUSES) as JobStatus[]).map((value) => ({ value, label: JOB_STATUSES[value].label }));

/** The fields the API takes, without the customer's name. */
export const toJobPayload = ({ teamId, customerId, workDate, startTime, address, service, note, status }: Job): JobPayload => ({ teamId, customerId, workDate, startTime, address, service, note, status });

interface JobFormProps {
    /** Empty for new work. */
    job?: Job;
    /** Filled in for new work. */
    teamId?: string;
    /** Filled in for new work. */
    customer?: CustomerInfo;
    workDate: string;
    teams: Team[];
    customers: CustomerInfo[];
    services: string[];
    onSave: (data: JobPayload) => Promise<void>;
    onClose: () => void;
}

const JobForm = ({ job, teamId, customer: initialCustomer, workDate, teams, customers, services, onSave, onClose }: JobFormProps) => {
    const [form, setForm] = useState<Partial<JobPayload>>(() =>
        job
            ? toJobPayload(job)
            : {
                  teamId,
                  customerId: initialCustomer?._id,
                  // The address the follow up was about, if one was chosen.
                  address: initialCustomer?.follows[0]?.add1 ?? initialCustomer?.address[0]?.add ?? null,
                  workDate,
                  status: 'planned'
              }
    );
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const update = (changes: Partial<JobPayload>) => setForm({ ...form, ...changes });

    const customer = customers.find(({ _id }) => _id === form.customerId);
    const missing = { team: submitted && !form.teamId, customer: submitted && !form.customerId, workDate: submitted && !form.workDate };

    const selectCustomer = (customerId: string) => {
        const address = customers.find(({ _id }) => _id === customerId)?.address[0]?.add;
        update({ customerId, address: address ?? null });
    };

    const save = async () => {
        setSubmitted(true);
        const { teamId, customerId, workDate, startTime = null, address = null, service = null, note = null, status = 'planned' } = form;
        if (saving || !teamId || !customerId || !workDate) return;

        setSaving(true);
        await onSave({ teamId, customerId, workDate, startTime, address, service, note, status });
        setSaving(false);
    };

    return (
        <Dialog visible header={job ? 'Edit Work' : 'Send a Team'} modal className="p-fluid w-[550px] max-w-[95vw]" footer={<DialogFooter onCancel={onClose} onConfirm={save} />} onHide={onClose}>
            {!job && customer?.plannedWork && <p className="mt-0 mb-4 rounded-md bg-amber-50 px-3 py-2 text-amber-900">A team is already sent: {formatVisit(customer.plannedWork)}. Saving sends one more.</p>}
            <FormField label="Team" htmlFor="team" error={missing.team && 'Team is required.'}>
                <Dropdown
                    inputId="team"
                    value={form.teamId}
                    options={teams.filter((team) => team.isActive || team.id === job?.teamId).map(({ id, name, members }) => ({ value: id, label: [name, members.map((member) => member.name).join(', ')].filter(Boolean).join(' · ') }))}
                    onChange={(e) => update({ teamId: e.value })}
                    placeholder="Select a Team"
                    emptyMessage="No active teams. Add one in Team Work."
                    invalid={missing.team}
                />
            </FormField>
            <FormField label="Customer" htmlFor="customer" error={missing.customer && 'Customer is required.'}>
                <Dropdown
                    inputId="customer"
                    value={form.customerId}
                    options={customers.map(({ _id, name, phone, zone }) => ({ value: _id, label: [name, phone, zone].filter(Boolean).join(' · ') }))}
                    onChange={(e) => selectCustomer(e.value)}
                    filter
                    // Thousands of customers: only the visible ones are drawn.
                    virtualScrollerOptions={{ itemSize: 44 }}
                    placeholder="Select a Customer"
                    invalid={missing.customer}
                />
            </FormField>
            <FormField label="Address" htmlFor="address">
                <Dropdown
                    inputId="address"
                    value={form.address}
                    options={customer?.address.flatMap((item) => item.add || []) ?? []}
                    onChange={(e) => update({ address: e.value })}
                    editable
                    placeholder="Select or type"
                    emptyMessage="Type an address"
                />
            </FormField>

            <div className="grid gap-x-4 sm:grid-cols-2">
                <FormField label="Date" htmlFor="workDate" error={missing.workDate && 'Date is required.'}>
                    <Calendar inputId="workDate" value={form.workDate ? fromDayText(form.workDate) : null} onChange={(e) => update({ workDate: e.value ? toDayText(e.value) : undefined })} dateFormat="dd/mm/yy" showIcon invalid={missing.workDate} />
                </FormField>
                <FormField label="Time" htmlFor="startTime">
                    <Dropdown inputId="startTime" value={form.startTime} options={START_TIMES} onChange={(e) => update({ startTime: e.value ?? null })} showClear placeholder="Select a Time" />
                </FormField>
                <FormField label="Service" htmlFor="service">
                    <Dropdown inputId="service" value={form.service} options={services} onChange={(e) => update({ service: e.value })} editable placeholder="Select or type" emptyMessage="Type a service" />
                </FormField>
                <FormField label="Status" htmlFor="status">
                    <Dropdown inputId="status" value={form.status} options={STATUS_OPTIONS} onChange={(e) => update({ status: e.value })} />
                </FormField>
            </div>

            <FormField label="Note" htmlFor="note">
                <InputText id="note" value={form.note ?? ''} onChange={(e) => update({ note: e.target.value })} />
            </FormField>
        </Dialog>
    );
};

export default JobForm;
