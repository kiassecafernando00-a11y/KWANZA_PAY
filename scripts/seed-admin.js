const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

process.env.DATABASE_URL = "postgresql://postgres:root@localhost:5433/kwanzapay?schema=public";

const prisma = new PrismaClient();

async function main() {
    const passwordHash = await bcrypt.hash("admin123", 10);

    const admin = await prisma.user.upsert({
        where: { email: "admin@kwanzapay.ao" },
        update: {},
        create: {
            email: "admin@kwanzapay.ao",
            phoneNumber: "900000000",
            passwordHash,
            name: "Administrador KwanzaPay",
            role: "ADMIN",
            kycStatus: "VERIFIED"
        },
    });

    // Create admin wallet
    await prisma.wallet.create({
        data: {
            userId: admin.id,
            currency: "AOA",
            balance: 1000000 // 1 Million Kz initial capital
        }
    });

    console.log({ admin });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
