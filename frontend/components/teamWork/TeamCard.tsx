import { Button } from 'primereact/button';
import type { Job, Team } from '@/types';
import { formatStartTime } from '@/utils/workDay';
import { JOB_STATUSES } from './JobForm';
import { MIN_MEMBERS } from './TeamForm';

interface TeamCardProps {
    team: Team;
    /** The work of this team on the chosen day. */
    jobs: Job[];
    onEditTeam: () => void;
    onAddJob: () => void;
    onEditJob: (job: Job) => void;
    onDeleteJob: (job: Job) => void;
    onDone: (job: Job) => void;
}

const TeamCard = ({ team, jobs, onEditTeam, onAddJob, onEditJob, onDeleteJob, onDone }: TeamCardProps) => (
    <section className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                <h3 className="m-0 text-lg font-semibold wrap-anywhere text-gray-900">
                    {team.name}
                    {!team.isActive && <span className="ml-2 text-sm font-normal text-gray-500">Inactive</span>}
                </h3>
                {team.members.length > 0 && (
                    <ul className="mt-1 mb-0 list-none p-0 text-sm text-gray-700">
                        {team.members.map(({ id, name, phone }) => (
                            <li key={id} className="wrap-anywhere">
                                {[name, phone].filter(Boolean).join(' · ')}
                            </li>
                        ))}
                    </ul>
                )}
                {team.isActive && team.members.length < MIN_MEMBERS && <Button label="Add members" icon="pi pi-user-plus" size="small" text className="mt-1 px-0 py-1" onClick={onEditTeam} />}
            </div>
            <Button icon="pi pi-pencil" rounded text aria-label={`Edit ${team.name}`} className="shrink-0" onClick={onEditTeam} />
        </div>

        <div className="mt-4 flex flex-1 flex-col gap-3">
            {jobs.map((job) => {
                const { label, badge } = JOB_STATUSES[job.status];

                return (
                    <article key={job.id} className="rounded-xl bg-gray-50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-gray-900">{job.startTime ? formatStartTime(job.startTime) : 'No time set'}</span>
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}>{label}</span>
                        </div>
                        <div className="mt-2 font-semibold wrap-anywhere text-gray-900">{job.customer.name}</div>
                        <div className="text-sm wrap-anywhere text-gray-700">{job.customer.phone}</div>
                        <div className="mt-1 text-sm wrap-anywhere text-gray-700">{job.address || 'No address'}</div>
                        {job.service && <div className="mt-1 text-sm wrap-anywhere text-gray-700">{job.service}</div>}
                        {job.note && <div className="mt-1 text-sm wrap-anywhere text-gray-600">{job.note}</div>}
                        <div className="mt-2 flex items-center gap-1">
                            {job.status === 'planned' && <Button label="Mark as done" icon="pi pi-check" size="small" outlined severity="success" className="mr-auto bg-white px-3 py-1.5" onClick={() => onDone(job)} />}
                            <Button icon="pi pi-pencil" rounded text className="ml-auto" aria-label={`Edit work at ${job.customer.name}`} onClick={() => onEditJob(job)} />
                            <Button icon="pi pi-trash" rounded text severity="danger" aria-label={`Delete work at ${job.customer.name}`} onClick={() => onDeleteJob(job)} />
                        </div>
                    </article>
                );
            })}
            {jobs.length === 0 && <p className="m-0 text-sm text-gray-600">Not sent anywhere on this day.</p>}
        </div>

        {team.isActive && <Button label="Send to a customer" icon="pi pi-plus" outlined className="mt-4" onClick={onAddJob} />}
    </section>
);

export default TeamCard;
