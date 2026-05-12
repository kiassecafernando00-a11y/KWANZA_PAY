import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { Prisma } from "@prisma/client";

export type AuditAction =
    | "LOGIN"
    | "REGISTER"
    | "LOGOUT"
    | "UPDATE_PROFILE"
    | "CHANGE_PASSWORD"
    | "SET_PIN"
    | "DEPOSIT"
    | "WITHDRAWAL"
    | "TRANSFER"
    | "KYC_SUBMIT"
    | "KYC_REVIEW";

export async function logAudit(
    userId: string,
    action: AuditAction,
    details?: Record<string, unknown>,
    targetId?: string
) {
    try {
        const headerList = await headers();
        const ip = headerList.get("x-forwarded-for") || "unknown";

        await prisma.auditLog.create({
            data: {
                userId,
                action,
                details: (details as Prisma.InputJsonValue) || {},
                targetId,
                ipAddress: ip
            }
        });
    } catch (error) {
        console.error("Audit Log Failure (Critical):", error);
        // We don't throw here to avoid failing the main transaction, 
        // but in a strict banking app this might be debatable.
    }
}
