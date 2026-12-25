import type { CustomerInfo } from '@/types';

/** An imported customer can have more than one phone number, separated by commas. */
const ContactCell = ({ customer: { phone, email } }: { customer: CustomerInfo }) => (
    <>
        {phone?.split(', ').map((number) => (
            <div key={number} className="whitespace-nowrap">
                {number}
            </div>
        ))}
        <div className="text-sm">{email}</div>
    </>
);

export default ContactCell;
