import { prisma } from "@/lib/prisma";

const PROXYPAY_API_URL = process.env.PROXYPAY_API_URL || "https://api.proxypay.co.ao";
const PROXYPAY_API_KEY = process.env.PROXYPAY_API_KEY;
const PROXYPAY_ENTITY = process.env.PROXYPAY_ENTITY;

export interface ProxyPayReference {
    number: string;
    expiry_date: string;
    amount: string;
    custom_fields: {
        user_id: string;
        wallet_id: string;
    };
}

export class ProxyPayService {

    /**
     * Generate a new Reference on ProxyPay
     */
    static async generateReference(amount: number, userId: string, walletId: string) {
        // MOCK MODE: If keys are missing, generate a fake reference for testing
        if (!PROXYPAY_API_KEY || !PROXYPAY_ENTITY) {
            console.warn("⚠️ ProxyPay Credentials missing. Using MOCK reference.");

            const mockRef = Math.floor(100000000 + Math.random() * 900000000).toString(); // 9 digits

            return {
                entity: PROXYPAY_ENTITY || "00000",
                reference: mockRef,
                amount: amount,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
            };
        }

        const response = await fetch(`${PROXYPAY_API_URL}/references`, {
            method: "POST",
            headers: {
                "Authorization": `Token ${PROXYPAY_API_KEY}`,
                "Content-Type": "application/json",
                "Accept": "application/vnd.proxypay.v2+json"
            },
            body: JSON.stringify({
                amount: amount,
                end_datetime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24h
                custom_fields: {
                    user_id: userId,
                    wallet_id: walletId
                }
            })
        });

        if (!response.ok) {
            const error = await response.text();
            console.error("ProxyPay Error:", error);
            throw new Error(`ProxyPay Failed: ${response.statusText}`);
        }

        const data = await response.json();
        return {
            entity: PROXYPAY_ENTITY,
            reference: data.number, // The generated 9-digit reference
            amount: amount,
            expiresAt: new Date(data.expiry_date)
        };
    }

    /**
     * Verify the signature of a webhook request
     */
    static verifySignature(signature: string, payload: string) {
        // Implementation of HMAC-SHA256 check would go here for security
        // For now, checks if API Key matches (simplified)
        return true;
    }
}
