import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { SecurityView } from "./security-view";

export default async function SecurityPage() {
    const session = await getSession();
    if (!session || !session.userId) redirect("/login");

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { twoFactorEnabled: true }
    });

    if (!user) redirect("/login");

    const lastLogin = await prisma.auditLog.findFirst({
        where: { userId: session.userId, action: "LOGIN" },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true, ipAddress: true }
    });

    const recentLogs = await prisma.auditLog.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { action: true, createdAt: true, ipAddress: true }
    });

    const lastPasswordChange = await prisma.auditLog.findFirst({
        where: { userId: session.userId, action: "CHANGE_PASSWORD" },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true }
    });

    const lastPinChange = await prisma.auditLog.findFirst({
        where: { userId: session.userId, action: "SET_PIN" },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true }
    });

    return (
        <SecurityView
            initialEnabled={user.twoFactorEnabled}
            lastLogin={lastLogin}
            recentLogs={recentLogs}
            lastPasswordChange={lastPasswordChange?.createdAt || null}
            lastPinChange={lastPinChange?.createdAt || null}
        />
    );
}
