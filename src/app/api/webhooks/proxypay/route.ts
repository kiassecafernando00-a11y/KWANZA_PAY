import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function POST(req: NextRequest) {
    try {
        // 1. Validate the Provider (Optional Security Check)
        const signature = req.headers.get("x-proxypay-signature");
        if (!signature) {
            // In production, you MUST verify this signature!
            // return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();

        // ProxyPay sends an implementation of 'Payment' event
        const referenceId = body.reference_id; // The Reference ID (e.g., 900001234)
        const amount = body.amount;

        // 2. Find the Transaction
        // We look for a pending transaction with this reference
        const transaction = await prisma.transaction.findFirst({
            where: {
                // references stored as "ENTITY-REF", so we search endsWith
                reference: { endsWith: referenceId },
                status: "PENDING"
            }
        });

        if (!transaction) {
            console.log(`Transaction for Ref ${referenceId} not found or already paid.`);
            return NextResponse.json({ message: "Ignored" }, { status: 200 });
        }

        // 3. Process the Payment
        await prisma.$transaction([
            // Update Transaction
            prisma.transaction.update({
                where: { id: transaction.id },
                data: {
                    status: "COMPLETED",
                    metadata: { ...transaction.metadata as object, provider_payment_id: body.id }
                }
            }),
            // Credit Wallet
            prisma.wallet.update({
                where: { id: transaction.walletId },
                data: { balance: { increment: transaction.amount } }
            })
        ]);

        console.log(`Payment confirmed for Transaction ${transaction.id}`);

        // Revalidate Paths
        revalidatePath("/dashboard/wallet");

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("Webhook Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
