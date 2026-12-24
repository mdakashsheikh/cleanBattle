'use client';
import { useRouter } from 'next/navigation';
import { Menu } from 'primereact/menu';
import { Toast } from 'primereact/toast';
import { useRef } from 'react';
import { useNotify } from '@/hooks/useNotify';
import { LOGIN_PATH } from '@/services/api';
import { authService } from '@/services/auth';
import { useAuth } from './context/authcontext';

const ProfileMenu = () => {
    const router = useRouter();
    const { admin } = useAuth();
    const menu = useRef<Menu>(null);
    const { toast, notifyError } = useNotify();

    const logout = async () => {
        try {
            await authService.logout();
            // A full page load also drops the customer data kept in memory.
            window.location.replace(LOGIN_PATH);
        } catch (error) {
            notifyError(error);
        }
    };

    return (
        <>
            <Toast ref={toast} />
            <Menu
                ref={menu}
                id="profile-menu"
                popup
                popupAlignment="right"
                className="w-64"
                model={[
                    {
                        label: admin.name || admin.email,
                        items: [
                            { label: 'My profile', icon: 'pi pi-user', command: () => router.push('/admin/pages/profile') },
                            { label: 'Log out', icon: 'pi pi-sign-out', command: logout }
                        ]
                    }
                ]}
            />
            <button type="button" className="p-link layout-topbar-button" aria-label="Profile" aria-controls="profile-menu" aria-haspopup onClick={(e) => menu.current?.toggle(e)}>
                <i className="pi pi-user"></i>
                <span>Profile</span>
            </button>
        </>
    );
};

export default ProfileMenu;
