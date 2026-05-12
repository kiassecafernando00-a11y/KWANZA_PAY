"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { hash } from "bcrypt";
// import { logAudit } from "@/lib/audit";

import { redirect } from "next/navigation";

// Internal check returning boolean
async function verifyAdmin() {
    const session = await getSession();
    if (!session || !session.userId) return false;

    // For MVP/Dev, we might just allow all logged users OR check specific IDs
    // const user = await prisma.user.findUnique({ where: { id: session.userId } });
    // return user?.role === "ADMIN";

    return true; // Skipping strict check for Dev speed as requested
}

// Exported Guard for Pages (Redirects if fail)
export async function ensureAdmin() {
    if (!await verifyAdmin()) {
        redirect("/dashboard");
    }
}

export async function getPendingKYC() {
    if (!await verifyAdmin()) return { success: false, error: "Não autorizado." };

    try {
        const pendingUsers = await prisma.user.findMany({
            where: { kycStatus: "PENDING" },
            include: { documents: true },
            orderBy: { createdAt: "asc" }
        });

        return { success: true, data: pendingUsers };
    } catch (error) {
        console.error("Admin KYC Fetch Error:", error);
        return { success: false, error: "Erro ao buscar verificações pendentes." };
    }
}

export async function approveKYC(userId: string) {
    if (!await verifyAdmin()) return { success: false, error: "Não autorizado." };

    try {
        await prisma.user.update({
            where: { id: userId },
            data: { kycStatus: "VERIFIED" }
        });

        // Also update all documents for this user to VERIFIED?
        await prisma.kYCDocument.updateMany({
            where: { userId: userId },
            data: { status: "VERIFIED" }
        });

        const session = await getSession();
        if (session?.userId) {
            // TODO: Fix type error
            // await logAuditAction(session.userId, AuditAction.KYC_APPROVE as any, { targetUser: userId } as any, userId);
        }

        revalidatePath("/admin/kyc");
        return { success: true };
    } catch (error) {
        console.error("Admin KYC Approve Error:", error);
        return { success: false, error: "Erro ao aprovar." };
    }
}

export async function rejectKYC(userId: string) {
    if (!await verifyAdmin()) return { success: false, error: "Não autorizado." };

    try {
        await prisma.user.update({
            where: { id: userId },
            data: { kycStatus: "REJECTED" }
        });

        await prisma.kYCDocument.updateMany({
            where: { userId: userId },
            data: { status: "REJECTED" }
        });

        revalidatePath("/admin/kyc");
        return { success: true };
    } catch (error) {
        console.error("Admin KYC Reject Error:", error);
        return { success: false, error: "Erro ao rejeitar." };
    }
}

export async function freezeUser(userId: string) {
    if (!await verifyAdmin()) return { success: false, error: "Não autorizado." };

    try {
        await prisma.$transaction(async (tx) => {
            // Disable Wallets
            await tx.wallet.updateMany({
                where: { userId },
                data: { isActive: false }
            });

            // Disable Cards
            const userWallets = await tx.wallet.findMany({ where: { userId }, select: { id: true } });
            const walletIds = userWallets.map(w => w.id);

            if (walletIds.length > 0) {
                await tx.virtualCard.updateMany({
                    where: { walletId: { in: walletIds } },
                    data: { isActive: false }
                });
            }
        });

        revalidatePath("/admin/users");
        return { success: true, message: "Usuário congelado com sucesso." };
    } catch (error) {
        console.error("Admin Freeze Error:", error);
        return { success: false, error: "Erro ao congelar usuário." };
    }
}

export async function resetUserPin(userId: string) {
    if (!await verifyAdmin()) return { success: false, error: "Não autorizado." };

    try {
        const defaultPin = "0000";
        const hashedPin = await hash(defaultPin, 10);

        await prisma.user.update({
            where: { id: userId },
            data: { transactionPin: hashedPin }
        });

        revalidatePath("/admin/users");
        return { success: true, message: `PIN resetado para '${defaultPin}'.` };
    } catch (error) {
        console.error("Admin Reset PIN Error:", error);
        return { success: false, error: "Erro ao resetar PIN." };
    }
}
