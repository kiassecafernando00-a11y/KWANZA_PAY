import { prisma } from "@/lib/prisma";
import { AuditAction } from "@/lib/audit";

/**
 * Checks if a user has exceeded the allowed number of actions within a time window.
 * 
 * @param userId The user ID to check
 * @param actionType The type of action (e.g., TRANSFER_P2P)
 * @param limit Max allowed actions
 * @param windowMinutes Time window in minutes
 * @returns { allowed: boolean, error?: string }
 */
export async function checkTransactionVelocity(
    userId: string,
    actionType: AuditAction,
    limit: number = 5,
    windowMinutes: number = 10
) {
    const windowStart = new Date(Date.now() - windowMinutes * 60 * 1000);

    const count = await prisma.auditLog.count({
        where: {
            userId: userId,
            action: actionType,
            createdAt: {
                gte: windowStart
            }
        }
    });

    if (count >= limit) {
        return {
            allowed: false,
            error: `Muitas tentativas. Aguarde ${windowMinutes} minutos.`
        };
    }

    return { allowed: true };
}
