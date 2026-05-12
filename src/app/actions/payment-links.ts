"use server";

import { prisma } from "@/lib/prisma";
import { ProxyPayService } from "@/services/proxypay";
import { revalidatePath } from "next/cache";

export type PaymentLinkResult = {
    success: boolean;
    data?: {
        transactionId: string;
        reference: string;
        entity: string;
        amount: number;
        expiresAt: string;
    };
    message?: string;
};

/**
 * Creates a payment intent (PENDING transaction) and generates a ProxyPay reference.
 */
export async function createPaymentLink(userId: string | null, amount: number, description: string): Promise<PaymentLinkResult> {
    try {
        let finalUserId = userId;

        // Fallback for DEV/TESTING: If no user passed, grab the first one
        if (!finalUserId) {
            const firstUser = await prisma.user.findFirst();
            if (firstUser) finalUserId = firstUser.id;
        }

        if (!finalUserId) {
            return { success: false, message: "Usuário não identificado." };
        }
        if (amount <= 0) {
            return { success: false, message: "O valor deve ser maior que zero." };
        }

        // 1. Get User's First Active Wallet (Default to KZ)
        const wallet = await prisma.wallet.findFirst({
            where: { userId: finalUserId, currency: "AOA", isActive: true }
        });

        if (!wallet) {
            return { success: false, message: "Carteira Kz não encontrada ou inativa." };
        }

        // 2. Generate Real Reference via ProxyPay Service
        // This simulates a call to an external provider
        const proxypayData = await ProxyPayService.generateReference(amount, finalUserId, wallet.id);

        // 3. Create Pending Transaction record
        const transaction = await prisma.transaction.create({
            data: {
                walletId: wallet.id,
                type: "DEPOSIT", // Incoming money
                amount: amount,
                currency: "AOA",
                status: "PENDING",
                reference: proxypayData.reference, // Store the ref for lookup
                description: description || "Recebimento via Link",
                metadata: {
                    source: "payment_link",
                    provider: "PROXYPAY",
                    entity: proxypayData.entity,
                    expires_at: proxypayData.expiresAt
                }
            }
        });

        revalidatePath("/dashboard/wallet");

        return {
            success: true,
            data: {
                transactionId: transaction.id,
                reference: proxypayData.reference,
                entity: proxypayData.entity,
                amount: amount,
                expiresAt: proxypayData.expiresAt.toISOString()
            }
        };

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
        console.error("Create Payment Link Error:", error);
        return { success: false, message: `Falha: ${errorMessage}` };
    }
}
