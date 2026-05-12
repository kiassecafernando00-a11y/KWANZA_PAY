
import { ICardProvider, CardIssuanceResult, CardFundingResult } from "../types";
import { Currency } from "@prisma/client";

export class StripeProvider implements ICardProvider {

    constructor(private apiKey: string) { }

    async issueCard(userId: string, walletId: string, currency: Currency, brand: "VISA" | "MASTERCARD"): Promise<CardIssuanceResult> {
        console.log("StripeProvider: Issuing card via API...");
        // In real life: await stripe.issuing.cards.create(...)

        return {
            success: false,
            error: "Stripe Integration not configured yet. Please configure STRIPE_SECRET_KEY."
        };
    }

    async fundCard(cardId: string, amount: number): Promise<CardFundingResult> {
        console.log("StripeProvider: Funding card via API...");
        return { success: false, error: "Stripe not configured" };
    }

    async getSensitiveDetails(cardId: string): Promise<{ pan: string; cvv: string } | null> {
        console.log("StripeProvider: Fetching details via API...");
        // In real life: stripe.issuing.cards.retrieve(cardId, { expand: ['number', 'cvc'] })
        return null;
    }

    async freezeCard(cardId: string): Promise<boolean> {
        console.log("StripeProvider: Freezing via API...");
        return false;
    }

    async unfreezeCard(cardId: string): Promise<boolean> {
        console.log("StripeProvider: Unfreezing via API...");
        return false;
    }

    async cancelCard(cardId: string): Promise<boolean> {
        console.log("StripeProvider: Canceling via API...");
        return false;
    }
}
