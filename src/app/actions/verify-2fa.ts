"use server";

import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { authenticator } from "otplib";

export async function verify2FALogin(userId: string, token: string) {
    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || !user.twoFactorSecret || !user.twoFactorEnabled) {
            return { success: false, error: "Erro de validação 2FA." };
        }

        const isValid = authenticator.verify({ token, secret: user.twoFactorSecret });

        if (!isValid) {
            return { success: false, error: "Código incorreto." };
        }

        await createSession(user.id);
        await logAudit(user.id, "LOGIN", { method: "2fa" });

        return { success: true };
    } catch (error) {
        console.error("2FA Verify Error:", error);
        return { success: false, error: "Erro interno." };
    }
}
