"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function getUserProfile() {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: session.userId as string },
            select: {
                name: true,
                email: true,
                phoneNumber: true,
                createdAt: true,
            }
        });

        if (!user) {
            return { success: false, error: "Usuário não encontrado." };
        }

        return { success: true, data: user };
    } catch (error) {
        console.error("Get Profile Error:", error);
        return { success: false, error: "Erro ao buscar perfil." };
    }
}
