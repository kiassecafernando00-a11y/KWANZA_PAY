import { prisma } from "@/lib/prisma";
import { calculateExchange } from "@/lib/exchange";
import { Currency } from "@prisma/client";

export type AuthorizationResult =
    | { approved: true; authorizationId: string; amountDebited: number; currencyDebited: Currency }
    | { approved: false; reason: string };

export class JITAuthorizer {

    /**
     * Authorize a transaction in Real-Time.
     * 1. Check if card exists and is active.
     * 2. Check user's source wallet (AOA).
     * 3. Calculate Exchange Rate.
     * 4. If sufficient funds, debit wallet and approve.
     */
    static async authorizeTransaction(
        cardId: string,
        amount: number,
        currency: string, // Stripe currency (e.g. 'usd')
        merchant: string
    ): Promise<AuthorizationResult> {
        try {
            console.log(`[JIT] Authorizing ${amount} ${currency} for card ${cardId} at ${merchant}`);

            // 1. Fetch Card & Wallet
            const card = await prisma.virtualCard.findUnique({
                where: { id: cardId },
                include: { wallet: true }
            });

            if (!card) return { approved: false, reason: "card_invalid" };
            if (!card.isActive) return { approved: false, reason: "card_inactive" };

            // 2. Identify Source Wallet (We assume user pays from their Main AOA Wallet for JIT)
            // In a complex system, we might check the specific card's wallet first, but for JIT we often pull from main balance.
            // Let's stick to the current model: Card has a specific wallet. 
            // If the card is in USD, and balance is 0, we look for a fallback AOA wallet or failing that, reject.

            // Wait! JIT usually implies pulling from a central source or the user's main balance.
            // Let's look for the user's AOA wallet to fund this ON THE FLY.
            const userAoaWallet = await prisma.wallet.findFirst({
                where: { userId: card.wallet.userId, currency: "AOA" }
            });

            if (!userAoaWallet) return { approved: false, reason: "no_funding_source" };

            // 3. Calculate Cost in AOA
            // Note: 'currency' from stripe comes as lowercase 'usd', 'eur'.
            const targetCurrency = currency.toUpperCase() as Currency;
            // We need to convert FROM AOA TO Target to see how much AOA we need? 
            // No, we need to know how much AOA is required to buy 'amount' of 'targetCurrency'.
            // If expense is 10 USD. We need X AOA.
            // calculateExchange(amount, from, to) -> converts FROM -> TO.
            // We can't easily reverse it with the current simple lib without math.
            // Let's pretend we have a quote: 1 USD = 850 AOA.
            // Cost = 10 * 850 = 8500 AOA.

            // Let's use a helper or simple math here for the MVP JIT.
            // We'll use the Sell Rate (We sell USD to user, so we take AOA).
            const exchange = await calculateExchange(1, targetCurrency, "AOA");
            // Wait, calculateExchange(1, "USD", "AOA") = 1 USD -> 850 AOA.
            const rate = exchange.rate;
            const costInAoa = amount * rate;

            console.log(`[JIT] Cost: ${costInAoa} AOA (Rate: ${rate})`);

            if (Number(userAoaWallet.balance) < costInAoa) {
                return { approved: false, reason: "insufficient_funds" };
            }

            // 4. Atomic Transaction: Debit AOA Wallet
            // In a real JIT, we might just "Hold" the funds. Here we deduct immediately for simplicity.
            const txn = await prisma.$transaction(async (tx) => {
                // Deduct AOA
                await tx.wallet.update({
                    where: { id: userAoaWallet.id },
                    data: { balance: { decrement: costInAoa } }
                });

                // Record the "Forex Sale" / Spend
                return await tx.transaction.create({
                    data: {
                        walletId: userAoaWallet.id,
                        type: "WITHDRAWAL",
                        amount: -costInAoa,
                        currency: "AOA",
                        status: "COMPLETED",
                        description: `Compra JIT ${merchant} (${amount} ${targetCurrency})`,
                        metadata: {
                            cardId: card.id,
                            merchant,
                            originalAmount: amount,
                            originalCurrency: targetCurrency,
                            rate: rate
                        }
                    }
                });
            });

            return {
                approved: true,
                authorizationId: txn.id,
                amountDebited: costInAoa,
                currencyDebited: "AOA"
            };

        } catch (error) {
            console.error("[JIT] Error:", error);
            return { approved: false, reason: "system_error" };
        }
    }
}
