import { NextRequest, NextResponse } from "next/server";
import { JITAuthorizer } from "@/services/jit-authorizer";

// This would be verified with process.env.STRIPE_WEBHOOK_SECRET in production
const verifyStripeSignature = (req: NextRequest) => {
    return true; // Skipping verification for Dev/Demo
};

export async function POST(req: NextRequest) {
    try {
        if (!verifyStripeSignature(req)) {
            return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
        }

        const body = await req.json();
        const event = body;

        // Handle Issuing Authorization Request
        if (event.type === 'issuing_authorization.request') {
            const auth = event.data.object;
            const cardId = auth.card.id; // In real mapping, we map Stripe Card ID -> Internal Card ID
            // For this demo, let's assume we store the internal ID in metadata or map it somehow.
            // OR for simulation, we accept "cardId" passed in metadata.

            // SIMULATION HACK: Since we don't have real Stripe Card IDs mapped yet,
            // we will check if 'metadata.internal_card_id' exists in the payload.
            const internalCardId = auth.metadata?.internal_card_id || cardId;

            const merchant = auth.merchant_data?.name || "Unknown Merchant";
            const amount = auth.amount / 100; // Stripe provides integer cents
            const currency = auth.currency;

            console.log(`[Webhook] Received Auth Request: ${amount} ${currency} at ${merchant}`);

            const result = await JITAuthorizer.authorizeTransaction(
                internalCardId,
                amount,
                currency,
                merchant
            );

            if (result.approved) {
                console.log("[Webhook] Approved JIT Transaction!");
                return NextResponse.json({
                    approved: true,
                    metadata: {
                        internal_auth_id: result.authorizationId
                    }
                });
            } else {
                console.log(`[Webhook] Declined: ${result.reason}`);
                return NextResponse.json({
                    approved: false,
                    error: { reason: result.reason }
                });
            }
        }

        // Handle other events...
        return NextResponse.json({ received: true });

    } catch (error) {
        console.error("[Webhook] Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
