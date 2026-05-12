import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/currency";
import { Search, Users, UserCheck, Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import { UserDetailsSheet } from "./user-details-sheet";

export default async function AdminUsersPage() {
    const users = await prisma.user.findMany({
        include: {
            wallets: {
                include: {
                    cards: true,
                    transactions: {
                        take: 3,
                        orderBy: { createdAt: 'desc' }
                    }
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    const totalUsers = users.length;
    const verifiedUsers = users.filter(u => u.kycStatus === "VERIFIED").length;
    const totalBalanceAOA = users.reduce((acc, user) => {
        const w = user.wallets.find(w => w.currency === "AOA");
        return acc + (w ? Number(w.balance) : 0);
    }, 0);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header & Title */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Gestão de Usuários</h1>
                    <p className="text-slate-500 mt-1 text-lg">Administração completa da base de clientes.</p>
                </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="shadow-sm border-slate-200">
                    <CardContent className="p-4 flex items-center space-x-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                            <Users className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Total de Clientes</p>
                            <h3 className="text-2xl font-bold text-slate-900">{totalUsers}</h3>
                        </div>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-slate-200">
                    <CardContent className="p-4 flex items-center space-x-4">
                        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
                            <UserCheck className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Verificados (KYC)</p>
                            <h3 className="text-2xl font-bold text-slate-900">{verifiedUsers}</h3>
                        </div>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-slate-200">
                    <CardContent className="p-4 flex items-center space-x-4">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
                            <Wallet className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Liquidez dos Usuários</p>
                            <h3 className="text-2xl font-bold text-slate-900">{formatCurrency(totalBalanceAOA, "AOA")}</h3>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & Actions */}
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-slate-100">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                        type="search"
                        placeholder="Buscar por email, CPF ou nome..."
                        className="w-80 pl-9 bg-slate-50 border-slate-200 focus:bg-white transition-all"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline">Filtros Avançados</Button>
                    <Button className="bg-slate-900 text-white hover:bg-slate-800">Exportar Relatório CSV</Button>
                </div>
            </div>

            {/* Main Table */}
            <Card className="shadow-lg border-0 ring-1 ring-slate-900/5 overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50">
                        <TableRow>
                            <TableHead className="font-semibold text-slate-900">Usuário / ID</TableHead>
                            <TableHead className="font-semibold text-slate-900">Estado KYC</TableHead>
                            <TableHead className="font-semibold text-slate-900">Saldo Principal</TableHead>
                            <TableHead className="font-semibold text-slate-900">Cadastro</TableHead>
                            <TableHead className="text-right font-semibold text-slate-900">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => {
                            const aoaWallet = user.wallets.find(w => w.currency === "AOA");
                            const balance = aoaWallet ? Number(aoaWallet.balance) : 0;


                            // Sanitize user object for Client Component (Decimal -> string/number)
                            const serializedUser = {
                                ...user,
                                wallets: user.wallets.map(w => ({
                                    ...w,
                                    balance: Number(w.balance),
                                    cards: w.cards, // VirtualCard has no Decimal fields
                                    transactions: w.transactions.map(t => ({
                                        ...t,
                                        amount: Number(t.amount)
                                    }))
                                }))
                            };

                            // Fix types for client component
                            const safeUser: any = serializedUser;

                            return (
                                <TableRow key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                    <TableCell>
                                        <div className="font-medium text-slate-900">{user.name || "Sem nome"}</div>
                                        <div className="text-xs text-slate-500 font-mono">{user.email}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            className={
                                                user.kycStatus === "VERIFIED" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" :
                                                    user.kycStatus === "PENDING" ? "bg-amber-100 text-amber-700 hover:bg-amber-200" :
                                                        "bg-red-100 text-red-700 hover:bg-red-200"
                                            }
                                        >
                                            {user.kycStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {formatCurrency(balance, "AOA")}
                                    </TableCell>
                                    <TableCell className="text-slate-500">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <UserDetailsSheet
                                            user={safeUser}
                                        />
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}
