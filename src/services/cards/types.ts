
import { Currency, VirtualCard, Wallet } from "@prisma/client";

export type CardIssuanceResult = {
    success: boolean;
    card?: VirtualCard;
    error?: string;
};

export type CardFundingResult = {
    success: boolean;
    transactionId?: string;
    error?: string;
};

export interface ICardProvider {
    /**
     * Issues a new virtual card.
     * @param userId The owner of the card.
     * @param walletId The wallet ID to link (internal wallet).
     * @param currency The currency of the card.
     * @param brand Visa or Mastercard.
     */
    issueCard(userId: string, walletId: string, currency: Currency, brand: "VISA" | "MASTERCARD"): Promise<CardIssuanceResult>;

    /**
     * Funds a card (Simulation usually just moves internal balance, external APIs might need actual API calls)
     * @param cardId The card to fund.
     * @param amount The amount in the card's currency.
     */
    fundCard(cardId: string, amount: number): Promise<CardFundingResult>;

    /**
     * Reveal sensitive details.
     * @param cardId Internal card ID.
     */
    getSensitiveDetails(cardId: string): Promise<{ pan: string; cvv: string } | null>;

    /**
     * Freezes a card (Temporary block).
     */
    freezeCard(cardId: string): Promise<boolean>;

    /**
     * Unfreezes a card.
     */
    unfreezeCard(cardId: string): Promise<boolean>;

    /**
     * Permanently cancels a card.
     */
    cancelCard(cardId: string): Promise<boolean>;
}
