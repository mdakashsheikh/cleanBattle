import { ToggleButton } from 'primereact/togglebutton';
import type { ActiveStatus } from '@/types';

interface StatusToggleProps {
    status: ActiveStatus;
    onChange: (status: ActiveStatus) => void;
}

const StatusToggle = ({ status, onChange }: StatusToggleProps) => <ToggleButton onLabel="Active" offLabel="Inactive" onIcon="pi pi-check" offIcon="pi pi-times" checked={status === '1'} onChange={(e) => onChange(e.value ? '1' : '0')} />;

export default StatusToggle;
