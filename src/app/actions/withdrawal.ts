"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { createHash } from "crypto";

export async function requestWithdrawal(amount: number, iban: string, beneficiary: string) {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }
    const userId = session.userId as string;

    if (amount <= 0) return { success: false, error: "Valor inválido." };
    // Basic IBAN validation for Angola (AO06...)
    if (!iban.replace(/\s/g, '').toUpperCase().startsWith("AO06")) {
        return { success: false, error: "IBAN inválido. Deve começar por AO06." };
    }

    try {
        // 1. Strict KYC Check
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { kycStatus: true }
        });

        if (user?.kycStatus !== "VERIFIED") {
            await logAudit(userId, "WITHDRAWAL", { status: "BLOCKED_KYC", amount, iban });
            return { success: false, error: "Conta não verificada. Complete o KYC para realizar levantamentos." };
        }

        const wallet = await prisma.wallet.findFirst({
            where: { userId, currency: "AOA" }
        });

        if (!wallet) return { success: false, error: "Carteira principal não encontrada." };
        if (Number(wallet.balance) < amount) {
            return { success: false, error: "Saldo insuficiente." };
        }

        // Data to be hashed for integrity
        const integrityString = `${wallet.id}:WITHDRAWAL:-${amount}:AOA:${new Date().toISOString()}`;
        const integrityHash = createHash("sha256").update(integrityString).digest("hex");

        // Atomic Transaction: Debit Wallet + Create Record
        await prisma.$transaction(async (tx) => {
            // Debit funds immediately to lock them
            await tx.wallet.update({
                where: { id: wallet.id },
                data: { balance: { decrement: amount } }
            });

            // Create Transaction Record
            const txn = await tx.transaction.create({
                data: {
                    walletId: wallet.id,
                    type: "WITHDRAWAL",
                    amount: -amount, // Negative for outflow
                    currency: "AOA",
                    status: "PENDING", // Pending Admin Approval/Bank Processing
                    description: `Levantamento para ${iban}`,
                    hash: integrityHash,
                    metadata: {
                        beneficiary,
                        iban,
                        bank: "BFA/BAI/BIC" // Simplified
                    }
                }
            });

            // Log Success
            await logAudit(userId, "WITHDRAWAL", {
                status: "INITIATED",
                amount,
                txnId: txn.id
            }, txn.id);
        });

        revalidatePath("/dashboard/wallet");
        return { success: true };

    } catch (error) {
        console.error("Withdrawal Error:", error);
        return { success: false, error: "Erro ao processar pedido de levantamento." };
    }
}
