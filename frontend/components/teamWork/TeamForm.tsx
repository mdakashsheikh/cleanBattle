import { Checkbox } from 'primereact/checkbox';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import DialogFooter from '@/components/DialogFooter';
import FormField from '@/components/FormField';
import type { Team, TeamMember, TeamPayload } from '@/types';
import { createId } from '@/utils/createId';

export const MIN_MEMBERS = 3;
const MAX_MEMBERS = 4;

interface TeamFormProps {
    /** Empty for a new team. */
    team?: Team;
    onSave: (data: TeamPayload) => Promise<void>;
    onClose: () => void;
}

const TeamForm = ({ team, onSave, onClose }: TeamFormProps) => {
    const [name, setName] = useState(team?.name ?? '');
    const [isActive, setIsActive] = useState(team?.isActive ?? true);
    const [members, setMembers] = useState<TeamMember[]>(() => Array.from({ length: MAX_MEMBERS }, (_, i) => team?.members[i] ?? { id: String(createId()), name: '', phone: '' }));
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const filled = members.filter((member) => member.name.trim());
    // An inactive team gets no work, so it may be empty.
    const tooFew = isActive && filled.length < MIN_MEMBERS;
    const nameMissing = submitted && !name.trim();

    const updateMember = (id: string, changes: Partial<TeamMember>) => setMembers(members.map((member) => (member.id === id ? { ...member, ...changes } : member)));

    const save = async () => {
        setSubmitted(true);
        if (saving || !name.trim() || tooFew) return;

        setSaving(true);
        await onSave({ name, members: filled, isActive });
        setSaving(false);
    };

    return (
        <Dialog visible header={team ? 'Edit Team' : 'Add Team'} modal className="p-fluid w-[550px] max-w-[95vw]" footer={<DialogFooter onCancel={onClose} onConfirm={save} />} onHide={onClose}>
            <FormField label="Team Name" htmlFor="teamName" error={nameMissing && 'Team name is required.'}>
                <InputText id="teamName" value={name} onChange={(e) => setName(e.target.value)} invalid={nameMissing} />
            </FormField>

            <div className="mb-2">{`Members (${MIN_MEMBERS} to ${MAX_MEMBERS} people)`}</div>
            {members.map((member, i) => (
                <div key={member.id} className="mb-2 grid grid-cols-2 gap-2">
                    <InputText
                        value={member.name}
                        onChange={(e) => updateMember(member.id, { name: e.target.value })}
                        placeholder={i < MIN_MEMBERS ? `Name ${i + 1}` : `Name ${i + 1} (optional)`}
                        aria-label={`Name of member ${i + 1}`}
                        invalid={submitted && tooFew && i < MIN_MEMBERS && !member.name.trim()}
                    />
                    <InputText type="tel" value={member.phone} onChange={(e) => updateMember(member.id, { phone: e.target.value })} placeholder="Phone" aria-label={`Phone of member ${i + 1}`} />
                </div>
            ))}
            {submitted && tooFew && <small className="p-error">{`A team needs at least ${MIN_MEMBERS} members.`}</small>}

            {team && (
                <div className="mt-4 flex items-center gap-2">
                    <Checkbox inputId="teamActive" checked={isActive} onChange={(e) => setIsActive(!!e.checked)} />
                    <label htmlFor="teamActive">Active, can be sent to work</label>
                </div>
            )}
        </Dialog>
    );
};

export default TeamForm;
