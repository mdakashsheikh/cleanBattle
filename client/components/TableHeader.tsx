import { Button } from 'primereact/button';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';

interface TableHeaderProps {
    onSearch: (value: string) => void;
    addLabel?: string;
    onAdd?: () => void;
}

const TableHeader = ({ onSearch, addLabel, onAdd }: TableHeaderProps) => (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        {onAdd && <Button label={addLabel} icon="pi pi-plus" onClick={onAdd} />}
        <IconField iconPosition="left">
            <InputIcon className="pi pi-search" />
            <InputText type="search" className="w-full" onChange={(e) => onSearch(e.target.value)} placeholder="Search..." />
        </IconField>
    </div>
);

export default TableHeader;
