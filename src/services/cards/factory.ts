
import { ICardProvider } from "./types";
import { LocalProvider } from "./providers/local";
import { StripeProvider } from "./providers/stripe";

export class ProviderFactory {
    private static instance: ICardProvider;

    static getProvider(): ICardProvider {
        if (this.instance) return this.instance;

        const providerType = process.env.CARD_PROVIDER || "LOCAL";

        if (providerType === "STRIPE") {
            const apiKey = process.env.STRIPE_SECRET_KEY;
            if (!apiKey) {
                console.warn("Missing STRIPE_SECRET_KEY, falling back to LOCAL provider.");
                this.instance = new LocalProvider();
            } else {
                this.instance = new StripeProvider(apiKey);
            }
        } else {
            this.instance = new LocalProvider();
        }

        return this.instance;
    }
}
