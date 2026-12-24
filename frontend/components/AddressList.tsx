import type { CustomerAddress } from '@/types';

const AddressList = ({ addresses }: { addresses: CustomerAddress[] }) => (
    <ul className="flex flex-col gap-1">
        {addresses.map((address) => (
            <li key={address.id}>{address.add}</li>
        ))}
    </ul>
);

export default AddressList;
