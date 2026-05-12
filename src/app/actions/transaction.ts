"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function getUserTransactions() {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }

    try {
        const transactions = await prisma.transaction.findMany({
            where: {
                wallet: {
                    userId: session.userId as string
                },
                status: "COMPLETED" // Only show actual money that moved
            },
            orderBy: { createdAt: "desc" },
            take: 50, // Limit for now
        });

        // Serialize Decimal/Dates
        const safeTx = transactions.map(tx => ({
            ...tx,
            amount: Number(tx.amount),
            createdAt: tx.createdAt.toISOString() // Pass date as string to client
        }));

        return { success: true, data: safeTx };
    } catch (error) {
        console.error("Fetch Transactions Error:", error);
        return { success: false, error: "Erro ao buscar transações." };
    }
}
