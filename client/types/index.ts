/** The API sends the status as text: "1" is active, "0" is inactive. */
export type ActiveStatus = '0' | '1';

export interface Admin {
    id: string;
    email: string;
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
}

type NullableText = 'phone' | 'email' | 'whatsapp' | 'details';

export interface CustomerInfo extends Omit<CustomerInfoPayload, NullableText>, Record<NullableText, string | null> {
    _id: string;
    follows: FollowUp[];
    is_active: ActiveStatus;
    date: string;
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
