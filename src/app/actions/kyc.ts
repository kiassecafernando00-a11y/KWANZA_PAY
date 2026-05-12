"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

// const prisma = new PrismaClient();

export async function uploadKYCDocument(formData: FormData) {
    const session = await getSession();
    if (!session || !session.userId) {
        return { success: false, error: "Não autorizado." };
    }

    const userId = session.userId as string;
    const docType = formData.get("type") as string;
    const file = formData.get("file") as File;

    if (!file || !docType) {
        return { success: false, error: "Arquivo ou tipo de documento em falta." };
    }

    // In a real app, upload to S3/R2 here.
    // For MVP, we simulate by creating a fake URL
    const fakeUrl = `/uploads/${userId}/${Date.now()}_${file.name}`;

    try {
        // 1. Create Document Record
        await prisma.kYCDocument.create({
            data: {
                userId,
                type: docType,
                url: fakeUrl,
                status: "PENDING",
            }
        });

        // 2. Update User Status to PENDING (if not already)
        await prisma.user.update({
            where: { id: userId },
            data: { kycStatus: "PENDING" }
        });

        revalidatePath("/dashboard/kyc");
        return { success: true };
    } catch (error) {
        console.error("KYC Upload Error:", error);
        return { success: false, error: "Erro ao enviar documento." };
    }
}
