
import { ICardProvider, CardIssuanceResult, CardFundingResult } from "../types";
import { prisma } from "@/lib/prisma";
import { Currency } from "@prisma/client";
import { CardIssuerService } from "@/services/card-issuer";
import { encryptCardData, decryptCardData } from "@/lib/encryption";

export class LocalProvider implements ICardProvider {

    async issueCard(userId: string, walletId: string, currency: Currency, brand: "VISA" | "MASTERCARD"): Promise<CardIssuanceResult> {
        try {
            // 1. Generate Valid Details (Luhn Algorithm)
            const pan = CardIssuerService.generatePAN(brand);
            const cvv = CardIssuerService.generateCVV();
            const expiry = CardIssuerService.generateExpiry();

            // 2. Encrypt Sensitive Data
            const encryptedPan = encryptCardData(pan);
            const encryptedCvv = encryptCardData(cvv);

            // 3. Create Card Record
            const card = await prisma.virtualCard.create({
                data: {
                    walletId: walletId,
                    brand: brand,
                    type: "VIRTUAL",
                    cardNumber: encryptedPan,
                    cvv: encryptedCvv,
                    expiryMonth: expiry.month,
                    expiryYear: expiry.year,
                    label: `KwanzaPay ${brand} ${currency} (Dev)`,
                    isActive: true
                }
            });

            return { success: true, card };
        } catch (error) {
            console.error("LocalProvider Issue Error:", error);
            return { success: false, error: "Failed to issue local card" };
        }
    }

    async fundCard(cardId: string, amount: number): Promise<CardFundingResult> {
        // For Local Provider, funding is handled by the main wallet logic (Internal Transfer).
        // This method might be redundant if we treat local cards as just "Views" over a wallet, 
        // OR we can implement specific logic here if "Card Balance" was separate from "Wallet Balance".
        // In our current schema, Card -> Wallet. So funding the wallet funds the card.

        // We'll return success as a no-op or confirmation.
        return { success: true };
    }

    async getSensitiveDetails(cardId: string): Promise<{ pan: string; cvv: string } | null> {
        try {
            const card = await prisma.virtualCard.findUnique({ where: { id: cardId } });
            if (!card) return null;

            return {
                pan: decryptCardData(card.cardNumber),
                cvv: decryptCardData(card.cvv)
            };
        } catch (error) {
            console.error("LocalProvider Reveal Error:", error);
            return null;
        }
    }

    async freezeCard(cardId: string): Promise<boolean> {
        try {
            await prisma.virtualCard.update({ where: { id: cardId }, data: { isActive: false } });
            return true;
        } catch (e) { return false; }
    }

    async unfreezeCard(cardId: string): Promise<boolean> {
        try {
            await prisma.virtualCard.update({ where: { id: cardId }, data: { isActive: true } });
            return true;
        } catch (e) { return false; }
    }

    async cancelCard(cardId: string): Promise<boolean> {
        try {
            // For now, local cancellation just deactivates. 
            // In future schemas, we might have a 'status' enum (ACTIVE, FROZEN, CANCELED).
            await prisma.virtualCard.update({ where: { id: cardId }, data: { isActive: false } });
            return true;
        } catch (e) { return false; }
    }
}
