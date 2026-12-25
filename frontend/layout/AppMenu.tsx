'use client';
import type { MenuItem } from '@/types/layout';
import AppMenuitem from './AppMenuitem';
import { MenuProvider } from './context/menucontext';

const AppMenu = () => {
    const model: MenuItem[] = [
        {
            label: 'Home',
            items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/admin' }]
        },
        {
            label: 'Pages',
            icon: 'pi pi-fw pi-briefcase',
            to: '/admin/pages',
            items: [
                {
                    label: 'Customer Information',
                    icon: 'pi pi-fw pi-list',
                    to: '/admin/pages/customer_info'
                },
                {
                    label: 'Manager Panel',
                    icon: 'pi pi-fw pi-pencil',
                    to: '/admin/pages/manager_panel'
                },
                {
                    label: 'Team Work',
                    icon: 'pi pi-fw pi-users',
                    to: '/admin/pages/team_work'
                },
                {
                    label: 'Payments',
                    icon: 'pi pi-fw pi-wallet',
                    to: '/admin/pages/payments'
                }
            ]
        },

        {
            label: 'Setting',
            icon: 'pi pi-fw pi-briefcase',
            to: '/admin/pages',
            items: [
                {
                    label: 'Master Data',
                    icon: 'pi pi-fw pi-briefcase',
                    items: [
                        {
                            label: 'Data Source',
                            icon: 'pi pi-fw pi-database',
                            to: '/admin/master/data_source'
                        },
                        {
                            label: 'Data Group',
                            icon: 'pi pi-fw pi-server',
                            to: '/admin/master/data_group'
                        },
                        {
                            label: 'Type of Work',
                            icon: 'pi pi-fw pi-users',
                            to: '/admin/master/type_of_work'
                        },
                        {
                            label: 'Zone',
                            icon: 'pi pi-fw pi-globe',
                            to: '/admin/master/zone'
                        },
                        {
                            label: 'Category',
                            icon: 'pi pi-fw pi-list',
                            to: '/admin/master/category'
                        }
                    ]
                }
            ]
        }
        // {
        //     label: 'Hierarchy',
        //     items: [
        //         {
        //             label: 'Submenu 1',
        //             icon: 'pi pi-fw pi-bookmark',
        //             items: [
        //                 {
        //                     label: 'Submenu 1.1',
        //                     icon: 'pi pi-fw pi-bookmark',
        //                     items: [
        //                         { label: 'Submenu 1.1.1', icon: 'pi pi-fw pi-bookmark' },
        //                         { label: 'Submenu 1.1.2', icon: 'pi pi-fw pi-bookmark' },
        //                         { label: 'Submenu 1.1.3', icon: 'pi pi-fw pi-bookmark' }
        //                     ]
        //                 },
        //                 {
        //                     label: 'Submenu 1.2',
        //                     icon: 'pi pi-fw pi-bookmark',
        //                     items: [{ label: 'Submenu 1.2.1', icon: 'pi pi-fw pi-bookmark' }]
        //                 }
        //             ]
        //         },
        //         {
        //             label: 'Submenu 2',
        //             icon: 'pi pi-fw pi-bookmark',
        //             items: [
        //                 {
        //                     label: 'Submenu 2.1',
        //                     icon: 'pi pi-fw pi-bookmark',
        //                     items: [
        //                         { label: 'Submenu 2.1.1', icon: 'pi pi-fw pi-bookmark' },
        //                         { label: 'Submenu 2.1.2', icon: 'pi pi-fw pi-bookmark' }
        //                     ]
        //                 },
        //                 {
        //                     label: 'Submenu 2.2',
        //                     icon: 'pi pi-fw pi-bookmark',
        //                     items: [{ label: 'Submenu 2.2.1', icon: 'pi pi-fw pi-bookmark' }]
        //                 }
        //             ]
        //         }
        //     ]
        // },
    ];

    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, i) => {
                    return !item.separator ? <AppMenuitem item={item} root={true} index={i} key={item.label} /> : <li className="menu-separator" key={item.label}></li>;
                })}
            </ul>
        </MenuProvider>
    );
};

export default AppMenu;
