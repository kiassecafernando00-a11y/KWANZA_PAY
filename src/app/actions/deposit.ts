"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { generateMulticaixaReference } from "@/services/payment-gateway/multicaixa";
import { revalidatePath } from "next/cache";

export async function createDepositRequest(amount: number) {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }
    const userId = session.userId as string;

    try {
        // 1. Get Primary Wallet (AOA)
        const wallet = await prisma.wallet.findFirst({
            where: { userId, currency: "AOA" }
        });

        if (!wallet) return { success: false, error: "Carteira AOA não encontrada." };

        // 2. Generate Reference (Try Real, Fallback to Mock)
        let mcx;
        // Check if we have real keys to attempt real generation
        if (process.env.PROXYPAY_API_KEY && process.env.PROXYPAY_ENTITY) {
            const { ProxyPayService } = await import("@/services/proxypay");
            try {
                mcx = await ProxyPayService.generateReference(amount, userId, wallet.id);
            } catch (e) {
                console.error("Real Ref Gen Failed, falling back to mock", e);
                mcx = generateMulticaixaReference(amount);
            }
        } else {
            // Dev Mode / No Keys
            mcx = generateMulticaixaReference(amount);
        }

        // 3. Create Pending Transaction
        const transaction = await prisma.transaction.create({
            data: {
                walletId: wallet.id,
                type: "DEPOSIT",
                amount: amount,
                currency: "AOA",
                status: "PENDING",
                reference: `${mcx.entity}-${mcx.reference}`,
                description: "Depósito via Multicaixa",
                metadata: {
                    entity: mcx.entity,
                    reference: mcx.reference,
                    expiresAt: mcx.expiresAt
                }
            }
        });

        return { success: true, transactionId: transaction.id, referenceData: mcx };

    } catch (error) {
        console.error("Deposit Error:", error);
        return { success: false, error: "Erro ao gerar referência." };
    }
}

// SIMULATION ONLY: Mocks the callback receiving payment confirmation
export async function simulatePaymentSuccess(transactionId: string) {
    try {
        const tx = await prisma.transaction.findUnique({
            where: { id: transactionId },
            include: { wallet: true }
        });

        if (!tx || tx.status !== "PENDING") {
            return { success: false, error: "Transação inválida ou já processada." };
        }

        await prisma.$transaction([
            // Update Transaction Status
            prisma.transaction.update({
                where: { id: transactionId },
                data: { status: "COMPLETED" }
            }),
            // Credit Wallet Balance
            prisma.wallet.update({
                where: { id: tx.walletId },
                data: {
                    balance: { increment: tx.amount }
                }
            })
        ]);

        revalidatePath("/dashboard/wallet");
        revalidatePath("/dashboard/deposit");
        return { success: true };
    } catch (error) {
        console.error("Simulation Error:", error);
        return { success: false, error: "Erro ao processar pagamento simulado." };
    }
}
