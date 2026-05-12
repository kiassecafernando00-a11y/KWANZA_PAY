import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/currency";

export default async function AdminTransactionsPage() {
    // Determine the status color based on the status string
    const getStatusColor = (status: string) => {
        switch (status) {
            case "COMPLETED": return "default"; // or "success" if available in your badge variants
            case "PENDING": return "secondary"; // or "warning"
            case "FAILED": return "destructive";
            default: return "outline";
        }
    };

    const transactions = await prisma.transaction.findMany({
        take: 100,
        orderBy: { createdAt: 'desc' },
        include: {
            wallet: {
                include: { user: true }
            }
        }
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Transações Globais</h1>
                    <p className="text-slate-500">Registro mestre de todas as operações financeiras.</p>
                </div>
            </div>

            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Usuário</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Descrição</TableHead>
                            <TableHead>Data</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.map((tx) => (
                            <TableRow key={tx.id}>
                                <TableCell className="font-mono text-xs text-muted-foreground">
                                    {tx.id.slice(0, 8)}...
                                </TableCell>
                                <TableCell>
                                    <div className="font-medium text-sm">{tx.wallet.user.name}</div>
                                    <div className="text-xs text-muted-foreground">{tx.wallet.user.email}</div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">{tx.type}</Badge>
                                </TableCell>
                                <TableCell className={Number(tx.amount) > 0 ? "text-green-600 font-medium" : "text-slate-900"}>
                                    {formatCurrency(Number(tx.amount), tx.currency)}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={getStatusColor(tx.status)}>
                                        {tx.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-sm truncate max-w-[200px]">
                                    {tx.description}
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    {new Date(tx.createdAt).toLocaleString()}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}
