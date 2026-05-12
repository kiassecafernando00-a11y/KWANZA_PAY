
import { prisma } from "@/lib/prisma";
import { decryptCardData } from "@/lib/encryption";

export type AuthResponse = {
    approved: boolean;
    reason?: string;
    transactionId?: string;
    authCode?: string;
};

export class AuthorizationEngine {

    /**
     * Process an online transaction attempt
     * This mimics what VISA/Mastercard would call on our webhook
     */
    static async authorizeTransaction(
        pan: string,
        cvv: string,
        expiryMonth: number,
        expiryYear: number,
        amount: number,
        merchantName: string
    ): Promise<AuthResponse> {

        console.log(`[AuthEngine] Processing request for ${merchantName} Amount: ${amount}`);

        try {
            // 1. Find Card via Lookup (In real app, we'd hash PAN for lookup, but here we scan - strictly for demo simplicity or decrypt all? 
            // Better: We are the issuer, so we usually get a CardID or Token. But internet gateways send PAN.
            // For this realistic demo, we can't efficiently lookup encrypted PAN without a determinstic index.
            // -> Fallback: In this demo architecture, we'll assume the merchant sends the CardID (internal simulation)
            // OR simpler: we iterate active cards (bad perfo) OR we use a deterministic hash for lookup.
            // Let's assume we implement a Deterministic Hash later. For now, we will verify credentials against a specific Card ID if provided, 
            // or if this is a "Simulated" merchant from our own frontend, we pass the CardID internally.

            // To make it work with "Raw PAN" input from a generic form, we'd need to decrypt all active cards to find match (slow) 
            // or perform a lookup on a hash column.

            // Let's implement the "Simulate Payment" flow which provides the cardId.
            throw new Error("Direct PAN lookup not implemented for generic merchants yet. Use simulatePurchase(cardId).");

        } catch (e) {
            return { approved: false, reason: "System Error" };
        }
    }

    /**
     * Internal Simulation Method - efficiently mimics a transaction arriving at the switch
     */
    static async simulatePurchase(
        cardId: string,
        cvv: string,
        amount: number,
        merchant: string
    ): Promise<AuthResponse> {

        // 1. Fetch Card & Wallet
        const card = await prisma.virtualCard.findUnique({
            where: { id: cardId },
            include: { wallet: true }
        });

        if (!card) return { approved: false, reason: "Invalid Card" };
        if (!card.isActive) return { approved: false, reason: "Card Blocked/Frozen" };

        // 2. Security Checks (CVV)
        const decryptedCvv = decryptCardData(card.cvv);
        if (decryptedCvv !== cvv) {
            return { approved: false, reason: "Invalid CVV" };
        }

        // 3. Balance Check
        if (Number(card.wallet.balance) < amount) {
            return { approved: false, reason: "Insufficient Funds" };
        }

        // 4. Expiry Check
        const now = new Date();
        const cardDate = new Date(card.expiryYear, card.expiryMonth - 1);
        if (cardDate < now) {
            return { approved: false, reason: "Card Expired" };
        }

        // 5. Execute Transaction (Atomic)
        try {
            const result = await prisma.$transaction(async (tx) => {
                // Deduct Balance
                await tx.wallet.update({
                    where: { id: card.walletId },
                    data: { balance: { decrement: amount } }
                });

                // Create Transaction Record
                const transaction = await tx.transaction.create({
                    data: {
                        walletId: card.walletId,
                        type: "WITHDRAWAL", // Or 'PURCHASE' if we add that enum
                        status: "COMPLETED",
                        amount: amount,
                        currency: "AOA",
                        description: `Compra Cartão: ${merchant}`,
                        reference: `POS-${Math.floor(Math.random() * 1000000)}`,
                        metadata: {
                            merchant,
                            cardLast4: (await decryptCardData(card.cardNumber)).slice(-4),
                            networkAuthCode: Math.random().toString(36).substring(7).toUpperCase()
                        }
                    }
                });

                return transaction;
            });

            return {
                approved: true,
                transactionId: result.id,
                authCode: (result.metadata as any).networkAuthCode
            };

        } catch (e) {
            console.error("Transaction Commit Error", e);
            return { approved: false, reason: "Bank Declined" };
        }
    }
}
