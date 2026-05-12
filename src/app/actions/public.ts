"use server";

import { prisma } from "@/lib/prisma";

export async function getPublicContent() {
    try {
        const [banners, announcement, systemConfig] = await Promise.all([
            prisma.banner.findMany({
                where: { active: true },
                orderBy: { position: 'asc' }
            }),
            prisma.announcement.findFirst({
                where: { active: true }
            }),
            prisma.systemConfig.findFirst()
        ]);

        return { banners, announcement, systemConfig };
    } catch (error) {
        console.error("Public Fetch Error:", error);
        return { banners: [], announcement: null, systemConfig: null };
    }
}
