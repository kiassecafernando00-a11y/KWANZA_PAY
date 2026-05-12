"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

import { ProviderFactory } from "@/services/cards/factory";
import { calculateExchange } from "@/lib/exchange";
import { Currency } from "@prisma/client";
import { decryptCardData } from "@/lib/encryption";
import { AuthorizationEngine } from "@/services/authorization-engine";

export async function createVirtualCard(currency: Currency = "AOA") {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }
    const userId = session.userId as string;

    try {
        // 1. Get or Create Wallet for Transaction Currency
        let wallet = await prisma.wallet.findFirst({
            where: { userId, currency }
        });

        if (!wallet) {
            wallet = await prisma.wallet.create({
                data: {
                    userId,
                    currency,
                    balance: 0,
                    isActive: true
                }
            });
        }

        // 2. Issue Card via Provider (Local or Stripe)
        const result = await ProviderFactory.getProvider().issueCard(userId, wallet.id, currency, Math.random() > 0.5 ? "VISA" : "MASTERCARD");

        if (!result.success) {
            throw new Error(result.error);
        }

        revalidatePath("/dashboard/cards");
        revalidatePath("/dashboard/wallet");
        return { success: true };

    } catch (error) {
        console.error("Card Creation Error:", error);
        return { success: false, error: "Erro ao criar cartão virtual." };
    }
}

export async function fundCard(cardId: string, amountInAOA: number) {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, error: "Unauthorized" };

    try {
        // 1. Get Card & Text Destination Wallet
        const card = await prisma.virtualCard.findUnique({
            where: { id: cardId },
            include: { wallet: true }
        });
        if (!card) return { success: false, error: "Card not found" };

        const destWallet = card.wallet;

        // 2. Get Source AOA Wallet
        const sourceWallet = await prisma.wallet.findFirst({
            where: { userId: session.userId as string, currency: "AOA" }
        });
        if (!sourceWallet) return { success: false, error: "No AOA Wallet found" };
        if (Number(sourceWallet.balance) < amountInAOA) return { success: false, error: "Insufficient AOA Balance" };

        // 3. Calculate Exchange
        if (destWallet.currency === "AOA") {
            return { success: false, error: "Cartões AOA compartilham saldo direto da carteira." };
        }

        const exchange = await calculateExchange(amountInAOA, "AOA", destWallet.currency as "USD" | "EUR");

        // 4. Execute Transaction (Atomic)
        await prisma.$transaction(async (tx) => {
            // Debit Source
            await tx.wallet.update({
                where: { id: sourceWallet.id },
                data: { balance: { decrement: amountInAOA } }
            });

            // Credit Destination
            await tx.wallet.update({
                where: { id: destWallet.id },
                data: { balance: { increment: exchange.convertedAmount } }
            });

            // Log Exchange Transaction
            await tx.transaction.create({
                data: {
                    walletId: sourceWallet.id,
                    type: "EXCHANGE",
                    amount: -amountInAOA,
                    currency: "AOA",
                    status: "COMPLETED",
                    description: `Recarga Cartão ${destWallet.currency} (${exchange.rate.toFixed(4)})`,
                    metadata: {
                        cardId: card.id,
                        targetCurrency: destWallet.currency,
                        targetAmount: exchange.convertedAmount
                    }
                }
            });
        });

        // 5. Notify Provider (Optional Funding Sync)
        await ProviderFactory.getProvider().fundCard(cardId, exchange.convertedAmount);

        revalidatePath("/dashboard/cards");
        revalidatePath("/dashboard/wallet");
        return { success: true };

    } catch (error) {
        console.error("Funding Error:", error);
        return { success: false, error: "Falha no carregamento" };
    }
}

export async function getUserCards() {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, data: [] };

    try {
        const cards = await prisma.virtualCard.findMany({
            where: {
                wallet: { userId: session.userId as string }
            },
            include: { wallet: true },
            orderBy: { createdAt: 'desc' }
        });

        // Decrypt for UI display (Masked) and Serialize for Next.js
        const safeCards = cards.flatMap(c => { // Using flatMap to filter out failures
            let plainNumber = "";
            try {
                plainNumber = decryptCardData(c.cardNumber);
            } catch (e) {
                // Key rotation made this card 'corrupt'. Skip it.
                return [];
            }

            return [{
                ...c,
                wallet: {
                    ...c.wallet,
                    balance: c.wallet.balance.toNumber(), // Convert Decimal to Number
                    createdAt: c.wallet.createdAt.toISOString() // Ensure Date safe too
                },
                createdAt: c.createdAt.toISOString(), // Ensure Date safe
                cardNumber: `•••• •••• •••• ${plainNumber.slice(-4)}`, // Masked
                cvv: "***",
                fullNumber: plainNumber
            }];
        });

        return { success: true, data: safeCards };
    } catch (error) {
        console.error("Fetch Cards Error:", error);
        return { success: false, error: "Erro ao buscar cartões." };
    }
}

export async function getCardSensitiveDetails(cardId: string) {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, error: "Unauthorized" };

    try {
        // Delegate to Provider
        const details = await ProviderFactory.getProvider().getSensitiveDetails(cardId);

        if (!details) return { success: false, error: "Card not found or data unavailable" };

        return {
            success: true,
            data: details
        };
    } catch (error) {
        console.error("Reveal Error:", error);
        return { success: false, error: "Falha ao descriptografar dados." };
    }
}

export async function simulateCardTransaction(cardId: string, merchant: string, amount: number, cvvAttempt: string) {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, error: "Unauthorized" };

    try {
        // Verify ownership
        const card = await prisma.virtualCard.findUnique({
            where: { id: cardId, wallet: { userId: session.userId as string } }
        });
        if (!card) return { success: false, error: "Card not found" };

        // Call the Engine
        const auth = await AuthorizationEngine.simulatePurchase(cardId, cvvAttempt, amount, merchant);

        if (auth.approved) {
            revalidatePath("/dashboard/wallet");
            revalidatePath("/dashboard/cards");
            revalidatePath("/dashboard/transactions");
            return { success: true, data: auth };
        } else {
            return { success: false, error: `Recusado: ${auth.reason}` };
        }

    } catch (error) {
        console.error("Sim Error:", error);
        return { success: false, error: "Erro no sistema de autorização." };
    }
}

export async function toggleCardStatus(cardId: string, action: "FREEZE" | "UNFREEZE" | "CANCEL") {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, error: "Unauthorized" };

    try {
        const provider = ProviderFactory.getProvider();
        let result = false;

        switch (action) {
            case "FREEZE":
                result = await provider.freezeCard(cardId);
                break;
            case "UNFREEZE":
                result = await provider.unfreezeCard(cardId);
                break;
            case "CANCEL":
                result = await provider.cancelCard(cardId);
                break;
        }

        if (result) {
            revalidatePath("/dashboard/cards");
            return { success: true };
        } else {
            return { success: false, error: "Falha ao atualizar status." };
        }
    } catch (error) {
        console.error("Status Update Error:", error);
        return { success: false, error: "Erro ao atualizar cartão." };
    }
}
