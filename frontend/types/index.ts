/** The API sends the status as text: "1" is active, "0" is inactive. */
export type ActiveStatus = '0' | '1';

export interface Admin {
    id: string;
    email: string;
    /** Empty until the admin fills it in. */
    name: string;
    createdAt: string;
}

export interface ProfilePayload {
    name: string;
    email: string;
    /** Only needed to change the email. */
    currentPassword?: string;
}

export interface MasterData {
    _id: string;
    name: string;
    details: string | null;
    /** Only the types of work have a price. */
    basePrice?: number | null;
    is_active: ActiveStatus;
    date: string;
}

export interface MasterDataPayload {
    name: string;
    details: string;
    /** Sent as typed; the API checks that it is a number. */
    basePrice?: string;
}

export interface CustomerAddress {
    id: string | number;
    add?: string;
}

export type RowColor = 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'gray';

export interface FollowUp {
    id?: string;
    /** Id of the customer address this follow up is about. */
    aid?: string;
    add1?: string;
    priority?: string;
    potential?: string;
    followDate?: string | Date | null;
    ptime?: string | Date | null;
    feedback?: string;
    /** Picked by the admin to mark what kind of customer this is. */
    color?: RowColor;
}

export interface CustomerInfoPayload {
    zone: string;
    category: string;
    name: string;
    address: CustomerAddress[];
    asset: string[];
    phone: string;
    email: string;
    whatsapp: string;
    details: string;
    source: string;
    /** Floors and flats, as in "7(45)". */
    building: string;
    tank: string;
    /** How the last call went, for example "Booked". */
    leadStatus: string;
    /** The days the customer was called, as text. */
    contactDates: string;
    /** The price that was offered. It is not a payment. */
    quotedPrice: number | null;
}

type NullableText = 'phone' | 'email' | 'whatsapp' | 'details' | 'source' | 'building' | 'tank' | 'leadStatus' | 'contactDates';

export interface CustomerInfo extends Omit<CustomerInfoPayload, NullableText>, Record<NullableText, string | null> {
    _id: string;
    follows: FollowUp[];
    /** The day of the newest finished work, as in "2026-12-25". */
    lastWorkDate: string | null;
    /** The first visit that is not done yet. */
    plannedWork: { team: string; workDate: string; startTime: string | null } | null;
    is_active: ActiveStatus;
    date: string;
}

export interface TeamMember {
    id: string;
    name: string;
    phone: string;
}

export interface TeamPayload {
    name: string;
    members: TeamMember[];
    isActive: boolean;
}

export interface Team extends TeamPayload {
    id: string;
}

export type JobStatus = 'planned' | 'done' | 'cancelled';

/** One team sent to one customer on one day. */
export interface JobPayload {
    teamId: string;
    customerId: string;
    /** As in "2026-12-25". */
    workDate: string;
    /** 24 hours, as in "14:30". */
    startTime: string | null;
    address: string | null;
    service: string | null;
    note: string | null;
    status: JobStatus;
}

export interface Job extends JobPayload {
    id: string;
    customer: { name: string | null; phone: string | null };
}

export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'bank' | 'cash';

export interface PaymentPayload {
    customerId: string;
    amount: number;
    method: PaymentMethod;
    /** Not for cash. */
    transactionId: string;
    /** The worker who took the cash. Only for cash. */
    receivedBy: string;
    /** What the customer paid for, as shown on the invoice. */
    service: string;
    note: string;
    paidAt: Date;
}

export interface Payment {
    id: string;
    customerId: string;
    invoiceNo: number;
    customer: { name: string | null; phone: string | null; whatsapp: string | null; address: CustomerAddress[] };
    service: string | null;
    amount: number;
    method: PaymentMethod;
    transactionId: string | null;
    receivedBy: string | null;
    /** Empty while the cash is still with the worker. */
    handedOverAt: string | null;
    note: string | null;
    paidAt: string;
    createdAt: string;
}

export interface ListResponse<T> {
    AllData: T[];
}

/** What a visitor can pick in the form on the landing page. */
export interface QuoteOptions {
    zones: string[];
    categories: string[];
    services: string[];
}

export interface QuoteRequest {
    name: string;
    phone: string;
    zone: string;
    category: string;
    service: string;
    address: string;
    message: string;
}

/** A visitor sent the form on the landing page. */
export interface QuoteNotification {
    id: string;
    service: string;
    readAt: string | null;
    createdAt: string;
    customer: { name: string; phone: string; zone: string };
}

/** A customer to call today. */
export interface FollowUpNotification {
    customerId: string;
    name: string | null;
    phone: string | null;
    zone: string | null;
    /** When to call, if a time was chosen. Only the time of day counts. */
    time: string | null;
    feedback: string | null;
    isRead: boolean;
}

export interface NotificationList {
    /** The day of `followUps`, as in "2026-12-25". Changes at midnight. */
    day: string;
    followUps: FollowUpNotification[];
    /** Newest first. */
    items: QuoteNotification[];
    /** Counts every unread notification, also those not in `items`. */
    unread: number;
}
