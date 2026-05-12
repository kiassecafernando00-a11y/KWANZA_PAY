"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

async function ensureAdmin() {
    const session = await getSession();
    if (!session || !session.userId) return false;
    return true; // Simplified for MVP
}

export async function getAuditLogs() {
    if (!await ensureAdmin()) return { success: false, error: "Não autorizado." };

    try {
        const logs = await prisma.auditLog.findMany({
            include: {
                user: { select: { name: true, email: true } }
            },
            orderBy: { createdAt: "desc" },
            take: 50
        });

        return { success: true, data: logs };
    } catch (error) {
        console.error("Admin Audit Fetch Error:", error);
        return { success: false, error: "Erro ao buscar logs." };
    }
}
