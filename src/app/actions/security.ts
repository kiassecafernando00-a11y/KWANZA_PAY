"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import { revalidatePath } from "next/cache";

export async function generate2FASecret() {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, error: "Não autenticado" };

    try {
        const user = await prisma.user.findUnique({ where: { id: session.userId } });
        if (!user) return { success: false, error: "Usuário não encontrado" };

        if (user.twoFactorEnabled) {
            return { success: false, error: "2FA já está ativado." };
        }

        const secret = authenticator.generateSecret();
        // Use normalized email or a fallback
        const label = user.email || `User-${user.id.slice(0, 4)}`;
        const otpauth = authenticator.keyuri(label, "KwanzaPay", secret);
        const qrCodeUrl = await QRCode.toDataURL(otpauth);

        // Save secret temporarily (or permanently but not enabled yet)
        await prisma.user.update({
            where: { id: user.id },
            data: { twoFactorSecret: secret }
        });

        // Return email/label for UI feedback if needed
        return { success: true, secret, qrCodeUrl, email: label };
    } catch (error) {
        console.error("2FA Gen Error:", error);
        return { success: false, error: "Erro ao gerar 2FA." };
    }
}

export async function enable2FA(token: string, secret?: string) {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, error: "Não autenticado" };

    try {
        const user = await prisma.user.findUnique({ where: { id: session.userId } });
        // Use provided secret (from setup phase) or stored secret
        const secretToVerify = secret || user?.twoFactorSecret;

        if (!secretToVerify) return { success: false, error: "Configuração não iniciada." };

        const isValid = authenticator.verify({ token, secret: secretToVerify });

        if (!isValid) {
            return { success: false, error: "Código inválido. Tente novamente." };
        }

        await prisma.user.update({
            where: { id: session.userId }, // Use session ID directly
            data: {
                twoFactorEnabled: true,
                // Ensure secret is saved if it was passed in arg (though typically we saved in gen step)
                twoFactorSecret: secretToVerify
            }
        });

        revalidatePath("/dashboard/security");
        return { success: true };
    } catch (error) {
        console.error("2FA Enable Error:", error);
        return { success: false, error: "Erro ao ativar 2FA." };
    }
}

export async function disable2FA() {
    const session = await getSession();
    if (!session || !session.userId) return { success: false, error: "Não autenticado" };

    try {
        await prisma.user.update({
            where: { id: session.userId },
            data: {
                twoFactorEnabled: false,
                twoFactorSecret: null
            }
        });

        revalidatePath("/dashboard/security");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Erro ao desativar." };
    }
}

export async function get2FAStatus() {
    const session = await getSession();
    if (!session || !session.userId) return { enabled: false };

    try {
        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { twoFactorEnabled: true }
        });
        return { enabled: !!user?.twoFactorEnabled };
    } catch (error) {
        return { enabled: false };
    }
}

export const generateTwoFactorSecret = generate2FASecret;
export const enableTwoFactor = enable2FA;
export const disableTwoFactor = disable2FA;
