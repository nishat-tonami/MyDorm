import { useEffect, useState } from 'react';
import {
    ClipboardList,
    CheckCircle2,
    MessageSquare,
    Repeat2,
} from 'lucide-react';

import { adminApi } from '../../services/adminApi';
import StatCard from '../../components/dashboard/StatCard';
import RecentApplicationsTable from '../../components/dashboard/admin/RecentApplicationsTable.jsx'
import RecentComplaintsTable from '../../components/dashboard/admin/RecentComplaintsTable.jsx'
import QuickActions from '../../components/dashboard/admin/QuickActions.jsx'

export default function AdminDashboardOverview() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const { data } = await adminApi.getDashboardOverview();
                setDashboard(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="py-10 text-center text-[#777]">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <section className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                {/* Left column */}
                <div className="lg:col-span-3 grid grid-cols-2 gap-5">
                  
                        <StatCard
                            title="Pending Applications"
                            value={dashboard.stats.pendingApplications}
                            description="Awaiting review"
                            icon={ClipboardList}
                        />

                        <StatCard
                            title="Waitlisted Applications"
                            value={dashboard.stats.waitlistedApplications}
                            description="Awaiting vacancies"
                            icon={ClipboardList}
                        />
                    

                    <StatCard
                        title="Pending Room Change Requests"
                        value={dashboard.stats.pendingRoomChangeRequests}
                        description="Waiting for approval"
                        icon={Repeat2}
                    />

                    <StatCard
                        title="Pending Complaints"
                        value={dashboard.stats.pendingComplaints}
                        description="Require immediate attention"
                        icon={MessageSquare}
                    />
                </div>

                {/* Right column */}
                <div className="lg:col-span-2 flex flex-col gap-5">

                    <StatCard
                        title="Available Beds"
                        value={dashboard.stats.availableBeds}
                        description="Ready for allocation"
                        icon={CheckCircle2}
                    />

                    <QuickActions />

                </div>
            </section>
            <div className="mt-8 grid grid-cols-1 xl:grid-cols-5 gap-6">
                <div className="xl:col-span-3">
                    <RecentApplicationsTable
                        applications={dashboard.recentApplications}
                    />
                </div>

                <div className="xl:col-span-2">
                    <div>
                        <RecentComplaintsTable
                            complaints={dashboard.recentComplaints}
                        />
                    </div>
                </div>

            </div>

        </div>
    );
}