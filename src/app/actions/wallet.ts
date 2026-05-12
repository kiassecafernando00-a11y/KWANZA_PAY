"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export type WalletData = {
    id: string;
    currency: string;
    balance: number;
    isActive: boolean;
};

export async function getUserWallets(): Promise<{ success: boolean; data?: WalletData[]; error?: string }> {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }

    try {
        const wallets = await prisma.wallet.findMany({
            where: { userId: session.userId as string },
            orderBy: { createdAt: "asc" },
        });

        // Convert Decimal to Number for frontend safety
        const safeWallets = wallets.map(w => ({
            ...w,
            balance: Number(w.balance),
        }));

        return { success: true, data: safeWallets };
    } catch (error) {
        console.error("Fetch Wallets Error:", error);
        return { success: false, error: "Erro ao buscar carteiras." };
    }
}

export async function createWallet(currency: "USD" | "EUR") {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }

    try {
        const existing = await prisma.wallet.findFirst({
            where: {
                userId: session.userId as string,
                currency: currency
            }
        });

        if (existing) {
            return { success: false, error: `Já possui uma carteira em ${currency}.` };
        }

        await prisma.wallet.create({
            data: {
                userId: session.userId as string,
                currency: currency,
                balance: 0.00
            }
        });

        return { success: true };
    } catch (error) {
        console.error("Create Wallet Error:", error);
        return { success: false, error: "Erro ao criar carteira." };
    }
}
