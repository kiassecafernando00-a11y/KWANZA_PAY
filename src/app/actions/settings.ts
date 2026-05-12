"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const profileSchema = z.object({
    name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
    avatarUrl: z.string().optional(),
});

// Type for the settings JSON
interface UserSettings {
    notifications?: {
        email: boolean;
        push: boolean;
        marketing: boolean;
    };
    theme?: "light" | "dark" | "system";
}

export async function updateProfile(currentState: any, formData: FormData) {
    try {
        const session = await getSession();
        if (!session || !session.userId) return { error: "Não autorizado." };

        const name = formData.get("name") as string;
        const avatarUrl = formData.get("avatarUrl") as string;

        const validated = profileSchema.safeParse({ name, avatarUrl });
        if (!validated.success) {
            return { error: validated.error.issues[0].message };
        }

        const dataToUpdate: any = { name: validated.data.name };
        if (validated.data.avatarUrl) {
            dataToUpdate.avatarUrl = validated.data.avatarUrl;
        }

        await prisma.user.update({
            where: { id: session.userId },
            data: dataToUpdate
        });

        await logAudit(session.userId, "UPDATE_PROFILE", { field: "profile" });
        revalidatePath("/settings");
        revalidatePath("/dashboard"); // To update sidebar/header name

        return { success: true, message: "Perfil atualizado com sucesso!" };

    } catch (error) {
        console.error("Update Profile Error:", error);
        return { error: "Erro ao atualizar perfil." };
    }
}

export async function updatePreferences(settings: UserSettings) {
    try {
        const session = await getSession();
        if (!session || !session.userId) return { error: "Não autorizado." };

        // Fetch current settings to merge
        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { settings: true }
        });

        const currentSettings = (user?.settings as Record<string, any>) || {};

        const newSettings = {
            ...currentSettings,
            ...settings
        };

        await prisma.user.update({
            where: { id: session.userId },
            data: { settings: newSettings }
        });

        revalidatePath("/settings");
        return { success: true };

    } catch (error) {
        console.error("Update Preferences Error:", error);
        return { error: "Erro ao salvar preferências." };
    }
}
