import { useEffect, useState } from "react";
import { getDashboard } from "@/api/dashboard";
import type { DashboardRes } from "@/types";
import toast from "react-hot-toast";
import StatCard from "@/components/dashboard/StatCard";

function Dashboard() {
    const [data, setData] = useState<DashboardRes | null>(null);

    useEffect(() => {
        getDashboard()
            .then((res) => setData(res.data))
            .catch(() => toast.error("Failed to load dashboard."));
    }, []);

    if (!data) return <div>Loading...</div>;

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 p-4">
            <StatCard label="Monthly Revenue" value={`Rs. ${data.monthlyRevenue}`} />
            <StatCard label="Pending Orders" value={data.pendingOrders} />
            <StatCard label="Unpaid Invoices" value={data.unpaidInvoices} />
        </div>
    );
}

export default Dashboard;