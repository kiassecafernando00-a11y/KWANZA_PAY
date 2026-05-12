import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

// Docker Connection: Port 5433, Password 'root'
const DATABASE_URL = "postgresql://postgres:root@localhost:5433/kwanzapay?schema=public";

export const prisma =
    globalForPrisma.prisma ||
    new PrismaClient({
        log: ["query"],
    });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
