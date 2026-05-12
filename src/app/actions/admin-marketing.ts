"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// --- FETCHING ---
export async function getMarketingData() {
    try {
        const [banners, announcement] = await Promise.all([
            prisma.banner.findMany({ orderBy: { position: 'asc' } }),
            prisma.announcement.findFirst() // Singleton announcement for now
        ]);
        return { banners, announcement };
    } catch (error) {
        console.error("Error fetching marketing data:", error);
        return { banners: [], announcement: null };
    }
}

// --- BANNERS ---
export async function createBanner(imageUrl: string, title: string, link: string) {
    try {
        if (!imageUrl) return { success: false, message: "URL da imagem é obrigatória." };

        await prisma.banner.create({
            data: {
                imageUrl,
                title,
                link,
                active: true,
                position: 0 // Default, logic to reorder could be added later
            }
        });

        revalidatePath("/admin/marketing");
        revalidatePath("/"); // Update Homepage
        return { success: true, message: "Banner criado com sucesso." };
    } catch (error) {
        return { success: false, message: "Erro ao criar banner." };
    }
}

export async function toggleBanner(id: string, currentState: boolean) {
    try {
        await prisma.banner.update({
            where: { id },
            data: { active: !currentState }
        });
        revalidatePath("/admin/marketing");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false, message: "Erro ao atualizar banner." };
    }
}

export async function deleteBanner(id: string) {
    try {
        await prisma.banner.delete({ where: { id } });
        revalidatePath("/admin/marketing");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false, message: "Erro ao deletar banner." };
    }
}

// --- ANNOUNCEMENTS ---
export async function updateAnnouncement(text: string, type: string, active: boolean) {
    try {
        const first = await prisma.announcement.findFirst();

        if (first) {
            await prisma.announcement.update({
                where: { id: first.id },
                data: { text, type, active }
            });
        } else {
            await prisma.announcement.create({
                data: { text, type, active }
            });
        }

        revalidatePath("/admin/marketing");
        revalidatePath("/");
        return { success: true, message: "Anúncio atualizado." };
    } catch (error) {
        return { success: false, message: "Erro ao salvar anúncio." };
    }
}
