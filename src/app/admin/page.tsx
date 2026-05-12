import { DashboardView } from "./dashboard-view";
import { getDashboardStats, getTransactionChartData } from "@/app/actions/admin-dashboard";
import { ensureAdmin } from "@/app/actions/admin";

export default async function AdminPage() {
    // 1. Ensure Security
    await ensureAdmin();

    // 2. Fetch Data
    const stats = await getDashboardStats();
    const chartData = await getTransactionChartData();

    // 3. Render View
    return (
        <div className="space-y-6">
            <DashboardView stats={stats} chartData={chartData} />
        </div>
    );
}
