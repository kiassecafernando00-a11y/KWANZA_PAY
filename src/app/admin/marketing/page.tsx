import { MarketingDashboard } from "./marketing-dashboard";
import { getMarketingData } from "@/app/actions/admin-marketing";
import { ensureAdmin } from "@/app/actions/admin";

export default async function MarketingPage() {
    await ensureAdmin();
    const data = await getMarketingData();

    return <MarketingDashboard banners={data.banners} announcement={data.announcement} />;
}
