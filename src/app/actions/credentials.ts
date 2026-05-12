"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function changePassword(currentState: any, formData: FormData) {
    try {
        const session = await getSession();
        if (!session || !session.userId) return { error: "Não autorizado." };

        const currentPassword = formData.get("currentPassword") as string;
        const newPassword = formData.get("newPassword") as string;
        const confirmPassword = formData.get("confirmPassword") as string;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return { error: "Todos os campos são obrigatórios." };
        }

        if (newPassword !== confirmPassword) {
            return { error: "As novas senhas não coincidem." };
        }

        if (newPassword.length < 6) {
            return { error: "A nova senha deve ter pelo menos 6 caracteres." };
        }

        const user = await prisma.user.findUnique({ where: { id: session.userId } });

        if (!user) return { error: "Usuário não encontrado." };

        const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isMatch) {
            return { error: "Senha atual incorreta." };
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: user.id },
            data: { passwordHash: hashedPassword }
        });

        await logAudit(user.id, "CHANGE_PASSWORD", { method: "web" });
        revalidatePath("/settings/security");

        return { success: true };

    } catch (error) {
        console.error("Change Password Error:", error);
        return { error: "Erro ao alterar senha." };
    }
}

export async function changeTransactionPin(currentState: any, formData: FormData) {
    try {
        const session = await getSession();
        if (!session || !session.userId) return { error: "Não autorizado." };

        const password = formData.get("password") as string;
        const newPin = formData.get("newPin") as string;
        const confirmPin = formData.get("confirmPin") as string;

        if (!password || !newPin) {
            return { error: "Senha e novo PIN são obrigatórios." };
        }

        if (newPin.length !== 4 || isNaN(Number(newPin))) {
            return { error: "PIN deve ter 4 dígitos numéricos." };
        }

        if (newPin !== confirmPin) {
            return { error: "Os PINs não coincidem." };
        }

        const user = await prisma.user.findUnique({ where: { id: session.userId } });
        if (!user) return { error: "Usuário não encontrado." };

        // Verify password before changing PIN for security
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return { error: "Senha incorreta. Impossível definir PIN." };
        }

        const hashedPin = await bcrypt.hash(newPin, 10);

        await prisma.user.update({
            where: { id: user.id },
            data: { transactionPin: hashedPin }
        });

        await logAudit(user.id, "SET_PIN", { method: "web" });
        revalidatePath("/settings/security");

        return { success: true };

    } catch (error) {
        console.error("Change PIN Error:", error);
        return { error: "Erro ao definir PIN." };
    }
}
