"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { createHash } from "crypto";

export async function sendMoneyP2P(recipientPhone: string, amount: number) {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }
    const userId = session.userId as string;
    const normalizedPhone = recipientPhone.replace(/^(?:\+244|00244)/, "");

    if (amount <= 0) return { success: false, error: "Valor inválido." };

    try {
        // 1. Strict KYC Check
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { kycStatus: true }
        });

        if (user?.kycStatus !== "VERIFIED") {
            await logAudit(userId, "TRANSFER", { status: "BLOCKED_KYC", amount });
            return { success: false, error: "Conta não verificada. Complete o KYC para realizar transferências." };
        }

        // 2. Find Recipient
        const recipient = await prisma.user.findUnique({
            where: { phoneNumber: normalizedPhone },
            include: { wallets: true }
        });

        if (!recipient) {
            return { success: false, error: "Destinatário não encontrado. Verifique o número." };
        }
        if (recipient.id === userId) {
            return { success: false, error: "Não pode enviar dinheiro para si mesmo." };
        }

        const recipientWallet = recipient.wallets.find(w => w.currency === "AOA");
        if (!recipientWallet) {
            return { success: false, error: "O destinatário não tem uma carteira Kwanza ativa." };
        }

        // 3. Find Sender Wallet & Check Balance
        const senderWallet = await prisma.wallet.findFirst({
            where: { userId, currency: "AOA" }
        });

        if (!senderWallet) return { success: false, error: "Sua carteira Kwanza não foi encontrada." };
        if (Number(senderWallet.balance) < amount) {
            return { success: false, error: "Saldo insuficiente." };
        }

        // Hash Calculations
        const timestamp = new Date().toISOString();
        const senderHash = createHash("sha256").update(`${senderWallet.id}:TRANSFER:-${amount}:AOA:${timestamp}`).digest("hex");
        const recipientHash = createHash("sha256").update(`${recipientWallet.id}:TRANSFER:${amount}:AOA:${timestamp}`).digest("hex");

        // 4. Execute Atomic Transfer
        const { senderTxId } = await prisma.$transaction(async (tx) => {
            // Debit Sender
            await tx.wallet.update({
                where: { id: senderWallet.id },
                data: { balance: { decrement: amount } }
            });

            // Credit Recipient
            await tx.wallet.update({
                where: { id: recipientWallet.id },
                data: { balance: { increment: amount } }
            });

            // Sender's Record (Debit)
            const senderTx = await tx.transaction.create({
                data: {
                    walletId: senderWallet.id,
                    type: "TRANSFER",
                    amount: -amount,
                    currency: "AOA",
                    status: "COMPLETED",
                    description: `P2P para ${recipient.name || recipient.phoneNumber}`,
                    reference: `P2P-OUT-${Date.now()}`,
                    hash: senderHash
                }
            });

            // Recipient's Record (Credit)
            await tx.transaction.create({
                data: {
                    walletId: recipientWallet.id,
                    type: "TRANSFER",
                    amount: amount,
                    currency: "AOA",
                    status: "COMPLETED",
                    description: `P2P de ${normalizedPhone}`,
                    reference: `P2P-IN-${Date.now()}`,
                    hash: recipientHash
                }
            });

            return { senderTxId: senderTx.id };
        });

        // Audit Log
        await logAudit(userId, "TRANSFER", {
            amount,
            recipient: normalizedPhone,
            txnId: senderTxId
        }, senderTxId);

        revalidatePath("/dashboard");
        return { success: true, data: { transactionId: senderTxId } };

    } catch (error) {
        console.error("P2P Error:", error);
        return { success: false, error: "Erro ao processar transferência." };
    }
}
