import type { MouseEvent } from 'react';

export interface MenuItem {
    label: string;
    icon?: string;
    to?: string;
    url?: string;
    target?: string;
    class?: string;
    badgeClass?: string;
    disabled?: boolean;
    visible?: boolean;
    replaceUrl?: boolean;
    separator?: boolean;
    items?: MenuItem[];
    command?: (event: { originalEvent: MouseEvent; item: MenuItem }) => void;
}

/** Elements the layout checks when closing a menu on an outside click. */
export interface AppTopbarRef {
    menubutton: HTMLButtonElement | null;
    topbarmenu: HTMLDivElement | null;
    topbarmenubutton: HTMLButtonElement | null;
}
