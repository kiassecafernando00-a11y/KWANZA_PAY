// Force Rebuild: World Class Dashboard
import { getUserWallets } from "@/app/actions/wallet";
import { getUserTransactions } from "@/app/actions/transaction";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownLeft, CreditCard, Plus, Activity, DollarSign, Wallet, Download, Send, RefreshCw, ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/currency";

export default async function DashboardHome() {
    const walletsRes = await getUserWallets();
    const transactionsRes = await getUserTransactions();

    const wallets = walletsRes.success ? walletsRes.data || [] : [];
    const transactions = transactionsRes.success ? transactionsRes.data || [] : [];

    const mainWallet = wallets.find(w => w.currency === "AOA") || { balance: 0, currency: "AOA" };
    const recentTransactions = transactions.slice(0, 5);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-1">
                        Visão Geral
                    </h1>
                    <p className="text-slate-500 font-medium">Aqui está o resumo da sua vida financeira hoje.</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="hidden md:flex text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
                        {new Date().toLocaleDateString('pt-AO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                    <Button size="lg" className="shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl border-0">
                        <Plus className="h-5 w-5 mr-2" />
                        Carregar Conta
                    </Button>
                </div>
            </div>

            {/* Main Hero Grid */}
            <div className="grid gap-6 md:grid-cols-12">

                {/* Main Balance Card - Glassmorphism Premium */}
                <div className="md:col-span-7 lg:col-span-8 relative overflow-hidden bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#4338ca] text-white shadow-2xl shadow-indigo-900/20 rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between min-h-[320px] group transition-all hover:scale-[1.01]">
                    {/* Abstract Shapes/Noise */}
                    <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-indigo-500/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-blue-500/20 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>
                    <div className="absolute inset-0 bg-[url('/noise.png')] opacity-5 pointer-events-none"></div>

                    <div className="relative z-10 flex justify-between items-start">
                        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-2xl">
                            <Wallet className="h-8 w-8 text-indigo-200" />
                        </div>
                        <div className="flex items-center gap-2 bg-black/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span className="text-sm font-medium text-indigo-100">KwanzaPay Integrado</span>
                        </div>
                    </div>

                    <div className="relative z-10 mt-8">
                        <span className="text-indigo-200/80 font-medium text-lg tracking-wide uppercase">Saldo Disponível</span>
                        <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-5xl sm:text-7xl font-bold tracking-tighter text-white drop-shadow-md">
                                {Number(mainWallet.balance).toLocaleString('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            <span className="text-2xl font-medium text-indigo-300">AOA</span>
                        </div>
                    </div>

                    <div className="relative z-10 mt-auto pt-8 flex items-center justify-between border-t border-white/10">
                        <div className="flex flex-col">
                            <span className="text-xs text-indigo-300 uppercase tracking-widest font-semibold">Titular</span>
                            <span className="font-medium text-white text-lg tracking-wide truncate">JOÃO MANUEL</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="hidden sm:block">
                                <span className="text-xs text-indigo-300 uppercase tracking-widest font-semibold block">Expira</span>
                                <span className="text-white font-medium">12/28</span>
                            </div>
                            <CreditCard className="h-10 w-10 text-white/50" />
                        </div>
                    </div>
                </div>

                {/* Cash Flow / Analytics Card */}
                <div className="md:col-span-5 lg:col-span-4 bg-white border border-slate-200 shadow-xl shadow-slate-200/50 rounded-[2.5rem] p-8 flex flex-col justify-between h-full relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-5">
                        <Activity className="w-32 h-32 rotate-12" />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-slate-900 font-bold text-xl">Fluxo de Caixa</h3>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">+12.5%</span>
                        </div>
                        <p className="text-slate-500 text-sm mb-6">Receita vs. Despesa (Últimos 7 dias)</p>

                        {/* Custom CSS Bar Chart */}
                        <div className="flex items-end justify-between h-[160px] w-full gap-2 mt-4">
                            {[40, 70, 45, 90, 60, 80, 50].map((height, i) => (
                                <div key={i} className="flex flex-col items-center gap-2 group w-full">
                                    <div className="relative w-full rounded-xl bg-slate-100 h-full flex items-end overflow-hidden">
                                        <div
                                            style={{ height: `${height}%` }}
                                            className={`w-full rounded-xl transition-all duration-1000 group-hover:opacity-80
                                                ${i === 3 ? 'bg-indigo-600 shadow-lg shadow-indigo-500/30' : 'bg-slate-300 group-hover:bg-slate-400'}`}
                                        ></div>
                                    </div>
                                    <span className={`text-[10px] font-bold ${i === 3 ? 'text-indigo-600' : 'text-slate-400'}`}>
                                        {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][i]}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs font-semibold text-slate-500">
                            <span>Entrada: <span className="text-emerald-600">Kz 0,00</span></span>
                            <span>Saída: <span className="text-rose-600">Kz 0,00</span></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions Dock */}
            <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4 px-2">Acesso Rápido</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { icon: ArrowDownLeft, color: "text-emerald-600", bg: "bg-emerald-50", title: "Depositar", desc: "Adicionar fundos", href: "/dashboard/deposit" },
                        { icon: Send, color: "text-indigo-600", bg: "bg-indigo-50", title: "Transferir", desc: "Enviar dinheiro", href: "/dashboard/transfer" },
                        { icon: Download, color: "text-rose-600", bg: "bg-rose-50", title: "Levantar", desc: "Sacar para o banco", href: "/dashboard/withdraw" },
                        { icon: CreditCard, color: "text-amber-600", bg: "bg-amber-50", title: "Cartões", desc: "Gerir virtuais", href: "/dashboard/cards" },
                    ].map((action, i) => (
                        <Link
                            key={i}
                            href={action.href}
                            className="bg-white border border-slate-200 shadow-sm hover:shadow-lg hover:shadow-indigo-500/5 hover:border-indigo-200 rounded-2xl p-4 flex items-center gap-4 transition-all group"
                        >
                            <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${action.bg} ${action.color} group-hover:scale-110 transition-transform shadow-sm`}>
                                <action.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">{action.title}</h4>
                                <p className="text-xs text-slate-500 font-medium">{action.desc}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Transactions List */}
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">Atividade Recente</h3>
                        <p className="text-sm text-slate-500">Seus últimos movimentos financeiros</p>
                    </div>
                    <Link href="/dashboard/transactions">
                        <Button variant="ghost" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold rounded-xl">
                            Ver Extrato Completo <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </Link>
                </div>

                <div className="space-y-4">
                    {recentTransactions.length === 0 ? (
                        <div className="text-center py-12 text-slate-400">
                            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Activity className="h-8 w-8 text-slate-300" />
                            </div>
                            <p>Ainda não tens movimentos registrados.</p>
                        </div>
                    ) : (
                        recentTransactions.map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors group cursor-pointer border border-transparent hover:border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shadow-sm
                                        ${tx.type === 'DEPOSIT' ? 'bg-emerald-100 text-emerald-600' :
                                            tx.type === 'WITHDRAWAL' ? 'bg-rose-100 text-rose-600' :
                                                'bg-indigo-100 text-indigo-600'}`}>
                                        {tx.type === 'DEPOSIT' ? <ArrowDownLeft className="h-6 w-6" /> :
                                            tx.type === 'WITHDRAWAL' ? <Download className="h-6 w-6" /> :
                                                <Send className="h-6 w-6" />}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-base">{tx.description || "Transação sem descrição"}</p>
                                        <p className="text-xs text-slate-500 font-medium">
                                            {new Date(tx.createdAt).toLocaleDateString('pt-AO', { day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                                <div className={`text-right ${tx.amount > 0 && tx.type === 'DEPOSIT' ? 'text-emerald-600' : 'text-slate-900'}`}>
                                    <p className="font-bold text-lg tracking-tight">
                                        {tx.type === 'DEPOSIT' ? '+' : '-'} {formatCurrency(tx.amount, tx.currency)}
                                    </p>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase
                                        ${tx.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                        {tx.status}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
