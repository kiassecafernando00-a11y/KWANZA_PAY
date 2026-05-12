import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { SettingsView } from "./settings-view";

export default async function SettingsPage() {
    const session = await getSession();
    if (!session || !session.userId) redirect("/login");

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: {
            name: true,
            email: true,
            phoneNumber: true,
            avatarUrl: true,
            settings: true,
            createdAt: true,
            role: true
        }
    });

    if (!user) redirect("/login");

    return (
        <SettingsView user={user} />
    );
}
