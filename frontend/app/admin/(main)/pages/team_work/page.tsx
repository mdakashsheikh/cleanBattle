'use client';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { useCallback, useEffect, useState } from 'react';
import DialogFooter from '@/components/DialogFooter';
import TableSkeleton from '@/components/TableSkeleton';
import JobForm, { toJobPayload } from '@/components/teamWork/JobForm';
import TeamCard from '@/components/teamWork/TeamCard';
import TeamForm from '@/components/teamWork/TeamForm';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import { masterDataServices } from '@/services/masterData';
import { jobService, teamService } from '@/services/teams';
import type { CustomerInfo, Job, JobPayload, Team, TeamPayload } from '@/types';
import { getActiveNames } from '@/utils/getActiveNames';
import { addDays, fromDayText, toDayText } from '@/utils/workDay';

const TeamWorkPage = () => {
    const { toast, notifySuccess, notifyError } = useNotify();
    const [day, setDay] = useState(() => toDayText(new Date()));
    const [teams, setTeams] = useState<Team[] | null>(null);
    /** With its day, so work of another day is never shown while loading. */
    const [work, setWork] = useState<{ day: string; jobs: Job[] } | null>(null);
    const [customers, setCustomers] = useState<CustomerInfo[]>([]);
    const [services, setServices] = useState<string[]>([]);
    const [teamForm, setTeamForm] = useState<{ team?: Team } | null>(null);
    const [jobForm, setJobForm] = useState<{ job?: Job; teamId?: string } | null>(null);
    const [toDelete, setToDelete] = useState<Job | null>(null);

    const loadTeams = useCallback(() => teamService.list().then(setTeams).catch(notifyError), [notifyError]);
    const loadJobs = useCallback(
        () =>
            jobService
                .list(day)
                .then((jobs) => setWork({ day, jobs }))
                .catch(notifyError),
        [day, notifyError]
    );

    useEffect(() => {
        loadTeams();
        customerInfoService
            .list()
            .then((list) => setCustomers(list.filter((customer) => customer.is_active === '1')))
            .catch(notifyError);
        masterDataServices.typeOfWork
            .list()
            .then((list) => setServices(getActiveNames(list).map((name) => name.trim())))
            .catch(notifyError);
    }, [loadTeams, notifyError]);

    useEffect(() => {
        loadJobs();
    }, [loadJobs]);

    const run = async (action: Promise<unknown>, message: string) => {
        try {
            await action;
            setTeamForm(null);
            setJobForm(null);
            setToDelete(null);
            notifySuccess(message);
            await Promise.all([loadTeams(), loadJobs()]);
        } catch (error) {
            notifyError(error);
        }
    };

    const saveTeam = (data: TeamPayload) => (teamForm?.team ? run(teamService.update(teamForm.team.id, data), 'Team is Updated') : run(teamService.create(data), 'New Team is Created'));
    const saveJob = (data: JobPayload) => (jobForm?.job ? run(jobService.update(jobForm.job.id, data), 'Work is Updated') : run(jobService.create(data), 'Team is Sent to Work'));

    const today = new Date();
    const date = fromDayText(day);
    const jobs = work?.day === day ? work.jobs : null;
    const getJobs = (team: Team) => jobs?.filter((job) => job.teamId === team.id) ?? [];
    // Inactive teams come last, so they can be made active again.
    const sortedTeams = teams && [...teams].sort((a, b) => Number(b.isActive) - Number(a.isActive));

    return (
        <div className="card">
            <Toast ref={toast} />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0">Team Work</h2>
                <div className="flex flex-wrap gap-2">
                    <Button label="Add Team" icon="pi pi-users" outlined onClick={() => setTeamForm({})} />
                    <Button label="Send a Team" icon="pi pi-plus" onClick={() => setJobForm({})} />
                </div>
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-2">
                <Button icon="pi pi-chevron-left" outlined aria-label="Previous day" onClick={() => setDay(toDayText(addDays(date, -1)))} />
                <Calendar value={date} onChange={(e) => e.value && setDay(toDayText(e.value))} dateFormat="D, d M yy" showIcon readOnlyInput aria-label="Day" className="w-60" inputClassName="min-w-0" />
                <Button icon="pi pi-chevron-right" outlined aria-label="Next day" onClick={() => setDay(toDayText(addDays(date, 1)))} />
                {day !== toDayText(today) && <Button label="Today" text onClick={() => setDay(toDayText(today))} />}
                {jobs && <span className="text-gray-700 sm:ml-auto">{jobs.length ? `${jobs.length} ${jobs.length === 1 ? 'visit' : 'visits'}, ${jobs.filter((job) => job.status === 'done').length} done` : 'No work on this day'}</span>}
            </div>

            {sortedTeams && jobs ? (
                <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {sortedTeams.map((team) => (
                        <TeamCard
                            key={team.id}
                            team={team}
                            jobs={getJobs(team)}
                            onEditTeam={() => setTeamForm({ team })}
                            onAddJob={() => setJobForm({ teamId: team.id })}
                            onEditJob={(job) => setJobForm({ job })}
                            onDeleteJob={setToDelete}
                            onDone={(job) => run(jobService.update(job.id, { ...toJobPayload(job), status: 'done' }), 'Work is Done')}
                        />
                    ))}
                    {sortedTeams.length === 0 && <p className="m-0 text-gray-700">No teams yet. Add a team to send it to work.</p>}
                </div>
            ) : (
                <TableSkeleton />
            )}

            {teamForm && <TeamForm team={teamForm.team} onSave={saveTeam} onClose={() => setTeamForm(null)} />}
            {jobForm && teams && <JobForm job={jobForm.job} teamId={jobForm.teamId} workDate={day} teams={teams} customers={customers} services={services} onSave={saveJob} onClose={() => setJobForm(null)} />}

            <Dialog
                visible={toDelete !== null}
                header="Confirm"
                modal
                className="w-[450px] max-w-[95vw]"
                footer={<DialogFooter cancelLabel="No" confirmLabel="Yes" onCancel={() => setToDelete(null)} onConfirm={() => toDelete && run(jobService.remove(toDelete.id), 'Work is Deleted')} />}
                onHide={() => setToDelete(null)}
            >
                {toDelete && (
                    <p className="m-0">
                        Are you sure you want to delete the work at <b>{toDelete.customer.name}</b>?
                    </p>
                )}
            </Dialog>
        </div>
    );
};

export default TeamWorkPage;
