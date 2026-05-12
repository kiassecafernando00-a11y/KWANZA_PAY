import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
    log: ["query"],
});

async function main() {
    console.log("Testing Prisma Connection...");
    try {
        const userCount = await prisma.user.count();
        console.log("Success! User count:", userCount);
    } catch (e) {
        console.error("Error connecting:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
