'use client';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Button } from 'primereact/button';

const AccessDeniedPage = () => {
    const router = useRouter();

    return (
        <div className="bg-gray-50 flex items-center justify-center min-h-screen min-w-screen overflow-hidden">
            <div className="flex flex-col items-center justify-center">
                <img src="/demo/images/access/logo-orange.svg" alt="Sakai logo" className="mb-8 w-24 shrink-0" />
                <div style={{ borderRadius: '56px', padding: '0.3rem', background: 'linear-gradient(180deg, rgba(247, 149, 48, 0.4) 10%, rgba(247, 149, 48, 0) 30%)' }}>
                    <div className="w-full bg-white py-20 px-8 sm:px-20 flex flex-col items-center" style={{ borderRadius: '53px' }}>
                        <div className="flex justify-center items-center bg-pink-500 rounded-full" style={{ height: '3.2rem', width: '3.2rem' }}>
                            <i className="pi pi-fw pi-exclamation-circle text-2xl text-white"></i>
                        </div>
                        <h1 className="text-gray-900 font-bold text-[2.5rem] mb-2">Access Denied</h1>
                        <div className="text-gray-600 mb-8">You do not have the necessary permisions.</div>
                        <img src="/demo/images/access/asset-access.svg" alt="Error" className="mb-8" width="80%" />
                        <Button icon="pi pi-arrow-left" label="Go to Dashboard" text onClick={() => router.push('/admin')} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccessDeniedPage;
