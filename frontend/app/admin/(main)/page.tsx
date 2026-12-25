'use client';
import { Toast } from 'primereact/toast';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import BarList from '@/components/dashboard/BarList';
import DashboardCard from '@/components/dashboard/DashboardCard';
import DashboardSkeleton from '@/components/dashboard/DashboardSkeleton';
import FollowUpList from '@/components/dashboard/FollowUpList';
import RevenueTiles from '@/components/dashboard/RevenueTiles';
import StatTile from '@/components/dashboard/StatTile';
import DonutChart from '@/components/dashboard/DonutChart';
import WeekChart from '@/components/dashboard/WeekChart';
import WelcomeBanner from '@/components/dashboard/WelcomeBanner';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import { paymentService } from '@/services/payments';
import type { CustomerInfo, Payment } from '@/types';
import { getDashboardStats } from '@/utils/dashboardStats';

const CUSTOMERS = '/admin/pages/customer_info';
const MANAGER_PANEL = '/admin/pages/manager_panel';

const DashboardPage = () => {
    const { toast, notifyError } = useNotify();
    const [customers, setCustomers] = useState<CustomerInfo[] | null>(null);
    const [payments, setPayments] = useState<Payment[] | null>(null);

    useEffect(() => {
        customerInfoService.list().then(setCustomers).catch(notifyError);
        paymentService.list().then(setPayments).catch(notifyError);
    }, [notifyError]);

    const stats = useMemo(() => customers && getDashboardStats(customers), [customers]);

    if (!stats) {
        return (
            <>
                <Toast ref={toast} />
                <DashboardSkeleton />
            </>
        );
    }

    const { activeCount, inactiveCount, todayCount, overdueCount, unscheduledCount } = stats;

    return (
        <div className="flex flex-col gap-6">
            <Toast ref={toast} />
            <WelcomeBanner todayCount={todayCount} overdueCount={overdueCount} weekCount={stats.week.reduce((sum, day) => sum + day.count, 0)} />

            <RevenueTiles payments={payments} />

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                <StatTile label="Active customers" value={activeCount} note={`${inactiveCount} inactive`} icon="pi-users" tone="indigo" href={CUSTOMERS} />
                <StatTile label="Follow ups today" value={todayCount} note={todayCount > 0 ? 'Call them today' : 'Nothing due today'} icon="pi-phone" tone="amber" href={MANAGER_PANEL} />
                <StatTile
                    label="Overdue follow ups"
                    value={overdueCount}
                    note={overdueCount > 0 ? 'The date has passed' : 'All up to date'}
                    icon={overdueCount > 0 ? 'pi-exclamation-circle' : 'pi-check-circle'}
                    tone={overdueCount > 0 ? 'red' : 'green'}
                    href={MANAGER_PANEL}
                />
                <StatTile label="No follow up date" value={unscheduledCount} note="Still to plan" icon="pi-calendar-plus" tone="gray" href={MANAGER_PANEL} />
            </div>

            <div className="grid gap-6 xl:grid-cols-5">
                <DashboardCard
                    title="Follow ups"
                    subtitle="Earliest date first"
                    className="xl:col-span-3"
                    action={
                        <Link href={MANAGER_PANEL} className="shrink-0 text-sm font-medium">
                            View all
                        </Link>
                    }
                >
                    <FollowUpList items={stats.scheduled} />
                </DashboardCard>
                <DashboardCard title="Next 7 days" subtitle="Follow ups per day" className="xl:col-span-2">
                    <WeekChart days={stats.week} />
                </DashboardCard>
            </div>

            <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                <DashboardCard title="Customer potential" subtitle="Active customers with a potential group">
                    <DonutChart items={stats.byPotential} totalLabel="customers" emptyMessage="No potential group chosen yet." />
                </DashboardCard>
                <DashboardCard title="Customers by zone" subtitle="Active customers">
                    <BarList items={stats.byZone} emptyMessage="No customers yet." />
                </DashboardCard>
                <DashboardCard title="Customers by category" subtitle="Active customers">
                    <BarList items={stats.byCategory} emptyMessage="No customers yet." />
                </DashboardCard>
            </div>
        </div>
    );
};

export default DashboardPage;
