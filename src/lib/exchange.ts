
import { prisma } from "@/lib/prisma";

// Mock Rates - In real app, fetch from National Bank or API
const RATES = {
    AOA: { USD: 0.0011, EUR: 0.0010, AOA: 1 }, // 1 AOA = 0.0011 USD (approx 900 AOA = 1 USD)
    USD: { AOA: 910.50, EUR: 0.92, USD: 1 },
    EUR: { AOA: 980.20, USD: 1.09, EUR: 1 }
};

export async function getExchangeRate(from: "AOA" | "USD" | "EUR", to: "AOA" | "USD" | "EUR"): Promise<number> {
    // Simulate API latency
    // await new Promise(r => setTimeout(r, 100));
    return RATES[from][to];
}

export async function calculateExchange(amount: number, from: "AOA" | "USD" | "EUR", to: "AOA" | "USD" | "EUR") {
    const rate = await getExchangeRate(from, to);
    // Add a spread/fee for the platform (profit)
    const margin = 0.02; // 2% spread
    const realRate = rate * (1 - margin);

    return {
        originalAmount: amount,
        rate: realRate,
        convertedAmount: Number((amount * realRate).toFixed(2)),
        fee: Number((amount * margin).toFixed(2))
    };
}
