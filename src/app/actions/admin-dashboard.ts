"use server";

import { prisma } from "@/lib/prisma";

export async function getDashboardStats() {
    try {
        const [
            totalUsers,
            totalTransactions,
            totalVolumeResult
        ] = await Promise.all([
            prisma.user.count(),
            prisma.transaction.count(),
            prisma.transaction.aggregate({
                _sum: {
                    amount: true
                },
                where: {
                    status: "COMPLETED",
                    type: { in: ["DEPOSIT", "WITHDRAWAL", "TRANSFER", "EXCHANGE"] } // Total Activity
                }
            })
        ]);

        // Get Monthly Growth (Users created this month)
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const newUsers = await prisma.user.count({
            where: {
                createdAt: {
                    gte: startOfMonth
                }
            }
        });

        return {
            totalUsers,
            totalTransactions,
            totalVolume: Number(totalVolumeResult._sum.amount || 0),
            newUsers
        };
    } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
        return { totalUsers: 0, totalTransactions: 0, totalVolume: 0, newUsers: 0 };
    }
}

// 
// export async function getTransactionChartData() {
//     try {
//         // Optimize: Use DB GroupBy if possible, or efficient JS aggregation on smaller dataset
//         // Since we added @@index([createdAt]), this range query is fast.
//         const sevenDaysAgo = new Date();
//         sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
//         sevenDaysAgo.setHours(0, 0, 0, 0);

//         // Aggregate by date using Prisma groupBy (more efficient than fetching all rows)
//         const dailyStats = await prisma.transaction.groupBy({
//             by: ['createdAt'],
//             where: {
//                 createdAt: { gte: sevenDaysAgo },
//                 status: "COMPLETED",
//                 // Only count inflows/volume relevant types if needed, or all completed
//             },
//             _sum: {
//                 amount: true
//             },
//         });

//         // Prisma groupBy returns Date objects in 'createdAt'.
//         // We need to map them to 'YYYY-MM-DD' buckets.
//         // Note: Prisma Key 'createdAt' will be the timestamp of the row in some DBs or grouping key.
//         // If DB truncates, great. If not, we might get multiple entries per day if times differ.
//         // Postgres 'groupBy' on a timestamp column groups by exact timestamp! 
//         // So 'groupBy' is NOT effective for date-bucketing without raw query.

//         // FALLBACK: Use findMany but with 'select' (Lightweight)
//         // The index makes retrieval fast. JS Loop is fast for <10k rows.

//         const transactions = await prisma.transaction.findMany({
//             where: {
//                 createdAt: { gte: sevenDaysAgo },
//                 status: "COMPLETED"
//             },
//             select: {
//                 createdAt: true,
//                 amount: true
//             }
//         });

//         const dailyData: Record<string, number> = {};

//         // Init 7 days
//         for (let i = 0; i < 7; i++) {
//             const d = new Date();
//             d.setDate(d.getDate() - i);
//             const key = d.toISOString().split('T')[0];
//             dailyData[key] = 0;
//         }

//         transactions.forEach(tx => {
//             const dateStr = tx.createdAt.toISOString().split('T')[0];
//             if (dailyData[dateStr] !== undefined) {
//                 dailyData[dateStr] += Number(tx.amount);
//             }
//         });

//         const chartData = Object.entries(dailyData)
//             .map(([date, amount]) => ({
//                 date: new Date(date).toLocaleDateString("pt-AO", { weekday: 'short', day: '2-digit' }),
//                 amount
//             }))
//             .reverse();

//         return chartData;

//     } catch (error) {
//         console.error("Chart Data Error", error);
//         return [];
//     }
// }

// Better Solution: Use Raw Query for Postgres Date Truncation (Highest Performance)
export async function getTransactionChartData() {
    try {
        // Raw query to group by day efficiently in Postgres
        // This utilizes the Index on createdAt
        const result = await prisma.$queryRaw`
            SELECT 
                DATE(createdAt) as day, 
                SUM(amount) as total 
            FROM "Transaction" 
            WHERE "createdAt" >= NOW() - INTERVAL '7 days' 
            AND "status" = 'COMPLETED'
            GROUP BY DATE(createdAt)
            ORDER BY day ASC
        `;

        // Type casting for raw result
        const rows = result as Array<{ day: Date | string, total: unknown }>;

        // Map to chart format
        // Ensure we fill gaps with 0? Recharts handles gaps or we can fill.
        // Let's safe-fill logic in JS.

        const dataMap: Record<string, number> = {};
        const today = new Date();

        // Init last 7 days keys
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            dataMap[d.toISOString().split('T')[0]] = 0;
        }

        rows.forEach(row => {
            // Postgres Date might be returned as Date object or string depending on driver
            const d = new Date(row.day);
            const key = d.toISOString().split('T')[0];
            if (dataMap[key] !== undefined) {
                // Determine if total is Decimal, Number, or string
                dataMap[key] = Number(row.total);
            }
        });

        return Object.entries(dataMap).map(([date, amount]) => ({
            date: new Date(date).toLocaleDateString("pt-AO", { weekday: 'short', day: '2-digit' }),
            amount
        }));

    } catch (error) {
        console.error("Failed to fetch chart data (Raw)", error);
        return [];
    }
}
