
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    console.log("--- DIAGNOSTIC START ---");

    // 1. Env Vars
    const key = process.env.PROXYPAY_API_KEY;
    const entity = process.env.PROXYPAY_ENTITY;
    console.log(`PROXYPAY_API_KEY present: ${!!key}`);
    console.log(`PROXYPAY_ENTITY present: ${!!entity}`);

    // 2. User
    const user = await prisma.user.findFirst({
        include: { wallets: true }
    });

    if (!user) {
        console.log("CRITICAL: No users found in database.");
    } else {
        console.log(`User found: ${user.id} (${user.email})`);
        console.log("Wallets:", user.wallets.map(w => `${w.currency} (Active: ${w.isActive})`));

        const aoaWallet = user.wallets.find(w => w.currency === 'AOA' && w.isActive);
        if (!aoaWallet) console.log("CRITICAL: No active AOA wallet found for user.");
        else console.log("OK: Active AOA wallet exists.");
    }
    console.log("--- DIAGNOSTIC END ---");
}

check()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
