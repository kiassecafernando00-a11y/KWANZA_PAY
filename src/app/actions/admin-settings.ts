"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getSystemConfig() {
    try {
        let config = await prisma.systemConfig.findFirst();

        // Auto-seed if not exists (Singleton pattern)
        if (!config) {
            config = await prisma.systemConfig.create({
                data: {}
            });
        }

        // Serialize Decimals to Numbers for Client Components
        return {
            ...config,
            depositFee: Number(config.depositFee),
            withdrawalFee: Number(config.withdrawalFee),
            transferFee: Number(config.transferFee),
            minWithdrawal: Number(config.minWithdrawal),
            maxDailyTransfer: Number(config.maxDailyTransfer),
            // Ensure dates are strings or Date objects as expected
            updatedAt: config.updatedAt
        };
    } catch (error) {
        console.error("Error fetching system config:", error);
        return null; // Handle UI accordingly
    }
}

export async function updateSystemConfig(data: {
    platformName: string;
    supportEmail: string;
    depositFee: number;
    withdrawalFee: number;
    transferFee: number;
    minWithdrawal: number;
    maxDailyTransfer: number;
    maintenanceMode: boolean;
    allowNewRegistrations: boolean;
    footerAddress?: string;
    footerPhone?: string;
    facebookUrl?: string;
    instagramUrl?: string;
    linkedinUrl?: string;
}) {
    try {
        const first = await prisma.systemConfig.findFirst();

        if (!first) {
            await prisma.systemConfig.create({ data: {} });
            return { success: false, message: "Configuração inicializada. Tente novamente." };
        }

        await prisma.systemConfig.update({
            where: { id: first.id },
            data: {
                platformName: data.platformName,
                supportEmail: data.supportEmail,
                depositFee: data.depositFee,
                withdrawalFee: data.withdrawalFee,
                transferFee: data.transferFee,
                minWithdrawal: data.minWithdrawal,
                maxDailyTransfer: data.maxDailyTransfer,
                maintenanceMode: data.maintenanceMode,
                allowNewRegistrations: data.allowNewRegistrations,
                footerAddress: data.footerAddress,
                footerPhone: data.footerPhone,
                facebookUrl: data.facebookUrl,
                instagramUrl: data.instagramUrl,
                linkedinUrl: data.linkedinUrl
            }
        });

        revalidatePath("/admin/settings");
        return { success: true, message: "Definições do sistema atualizadas." };
    } catch (error) {
        console.error("Error updating config:", error);
        return { success: false, message: "Erro ao salvar definições." };
    }
}
