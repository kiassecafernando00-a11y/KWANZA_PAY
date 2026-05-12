"use client";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/currency";
import { User, Wallet, VirtualCard, Transaction } from "@prisma/client";
import { User as UserIcon, ShieldAlert, Ban, CheckCircle, Mail, CreditCard, Search, Activity } from "lucide-react";
import { useState } from "react";

import { approveKYC, freezeUser, resetUserPin } from "@/app/actions/admin";


interface UserDetailsSheetProps {
    // Accepting 'any' to bypass partial Decimal serialization issues
    user: any;
}

export function UserDetailsSheet({ user }: UserDetailsSheetProps) {
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);


    async function handleVerifyKYC() {
        if (!confirm("Aprovar KYC manualmente?")) return;
        setLoading(true);
        const result = await approveKYC(user.id);
        setLoading(false);
        if (result.success) {
            alert("KYC Aprovado com sucesso!");
        } else {
            alert("Erro: " + result.error);
        }
    }

    async function handleFreezeUser() {
        if (!confirm("Tem certeza que deseja congelar este usuário? Isso desativará carteiras e cartões.")) return;
        setLoading(true);
        const result = await freezeUser(user.id);
        setLoading(false);
        if (result.success) {
            alert(result.message);
        } else {
            alert("Erro: " + result.error);
        }
    }

    async function handleResetPin() {
        if (!confirm("Resetar PIN transacional para '0000'?")) return;
        setLoading(true);
        const result = await resetUserPin(user.id);
        setLoading(false);
        if (result.success) {
            alert(result.message);
        } else {
            alert("Erro: " + result.error);
        }
    }

    function copyToClipboard(text: string) {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    const aoaWallet = user.wallets.find((w: any) => w.currency === "AOA");
    const usdWallet = user.wallets.find((w: any) => w.currency === "USD");
    const eurWallet = user.wallets.find((w: any) => w.currency === "EUR");

    const allCards = user.wallets.flatMap((w: any) => w.cards);

    // Merge transactions from all wallets and sort
    const allTransactions = user.wallets.flatMap((w: any) => w.transactions)
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3);

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="border-slate-200 text-slate-700 hover:bg-slate-100 font-medium whitespace-nowrap">
                    <Search className="w-3 h-3 mr-1" /> Gerenciar
                </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto sm:max-w-md p-0 bg-slate-50">
                {/* Visual Header with Blur Effect */}
                <div className="bg-slate-900 h-32 relative overflow-hidden">
                    {/* Decorative background elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full mix-blend-overlay filter blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/10 rounded-full mix-blend-overlay filter blur-2xl translate-y-1/2 -translate-x-1/2"></div>
                </div>

                <div className="px-6 relative">
                    {/* Avatar - Negative Margin to overlap */}
                    <div className="-mt-12 mb-4 flex justify-between items-end">
                        <div className="h-24 w-24 rounded-full border-4 border-white bg-white shadow-md flex items-center justify-center text-slate-400 overflow-hidden relative z-10">
                            {(user as any).avatarUrl ? (
                                <img src={(user as any).avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                            ) : (
                                <UserIcon className="h-12 w-12 opacity-50" />
                            )}
                        </div>
                        <div className="mb-1">
                            <Badge variant={user.kycStatus === "VERIFIED" ? "default" : "secondary"} className="uppercase text-[10px] tracking-wider shadow-sm">
                                {user.kycStatus === "VERIFIED" ? <CheckCircle className="w-3 h-3 mr-1" /> : null}
                                {user.kycStatus}
                            </Badge>
                        </div>
                    </div>

                    {/* Header Info */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-2xl text-slate-900 leading-tight">{user.name}</h3>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 uppercase tracking-widest">{user.role}</span>
                        </div>

                        <div className="flex flex-col gap-1 sm:flex-row sm:gap-4 text-sm text-slate-500 mt-2">
                            <div className="flex items-center hover:text-indigo-600 transition-colors cursor-pointer group" onClick={() => copyToClipboard(user.id)} title="Copiar ID">
                                <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 mr-2">ID</span>
                                <span className="font-mono text-xs">{user.id.slice(0, 18)}...</span>
                                <span className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity text-xs">{copied ? "✓" : "📋"}</span>
                            </div>
                            <div className="flex items-center">
                                <Mail className="h-3 w-3 mr-2 opacity-70" />
                                <span className="truncate max-w-[200px]">{user.email}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-6 space-y-8">

                    {/* Financial Overview (Clean Grid) */}
                    <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Patrimônio Global</h4>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="bg-white p-3 rounded-lg border shadow-sm flex flex-col items-center justify-center text-center transition-all hover:border-indigo-200 cursor-default">
                                <span className="text-[10px] font-bold text-slate-400 mb-1">KWANZA</span>
                                <span className="font-mono font-bold text-slate-900 text-sm whitespace-nowrap">{formatCurrency(Number(aoaWallet?.balance || 0), "AOA").replace("Kz", "")}</span>
                                <span className="text-[10px] text-slate-300 mt-1">AOA</span>
                            </div>
                            <div className="bg-white p-3 rounded-lg border shadow-sm flex flex-col items-center justify-center text-center transition-all hover:border-emerald-200 cursor-default">
                                <span className="text-[10px] font-bold text-emerald-500 mb-1">DÓLAR</span>
                                <span className="font-mono font-bold text-slate-900 text-sm whitespace-nowrap">{formatCurrency(Number(usdWallet?.balance || 0), "USD").replace("$", "")}</span>
                                <span className="text-[10px] text-slate-300 mt-1">USD</span>
                            </div>
                            <div className="bg-white p-3 rounded-lg border shadow-sm flex flex-col items-center justify-center text-center transition-all hover:border-indigo-200 cursor-default">
                                <span className="text-[10px] font-bold text-indigo-500 mb-1">EURO</span>
                                <span className="font-mono font-bold text-slate-900 text-sm whitespace-nowrap">{formatCurrency(Number(eurWallet?.balance || 0), "EUR").replace("€", "")}</span>
                                <span className="text-[10px] text-slate-300 mt-1">EUR</span>
                            </div>
                        </div>
                    </div>

                    {/* Recent Transactions Feed */}
                    <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Última Atividade</h4>
                        <div className="bg-white rounded-lg border shadow-sm p-0 overflow-hidden">
                            {allTransactions.length === 0 ? (
                                <div className="p-4 text-center text-xs text-slate-400">Nenhuma transação recente.</div>
                            ) : (
                                <div className="divide-y">
                                    {allTransactions.map((tx: any) => (
                                        <div key={tx.id} className="p-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-full ${tx.type === 'DEPOSIT' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                                    {tx.type === 'DEPOSIT' ? <Activity className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium text-slate-800">{tx.description || tx.type}</p>
                                                    <p className="text-[10px] text-slate-400">{new Date(tx.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <span className={`text-xs font-mono font-medium ${tx.type === 'DEPOSIT' ? 'text-emerald-600' : 'text-slate-900'}`}>
                                                {tx.type === 'DEPOSIT' ? '+' : ''}{formatCurrency(Number(tx.amount), tx.currency)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Virtual Cards (Visual List with Chips) */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Cartões Digitais</h4>
                            <Badge variant="outline" className="text-[10px]">{allCards.length}</Badge>
                        </div>

                        {allCards.length === 0 ? (
                            <div className="p-4 border border-dashed rounded-lg text-center text-slate-400 text-sm bg-slate-50">
                                Nenhum cartão emitido para este cliente.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {allCards.map((card: any) => (
                                    <div key={card.id} className="relative group overflow-hidden rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white p-5 shadow-lg transition-all hover:shadow-xl hover:scale-[1.01] border border-slate-700">
                                        <div className="flex justify-between items-start">
                                            <div className="flex flex-col gap-2">
                                                {/* EMV Chip Simulation */}
                                                <div className="w-8 h-6 bg-amber-300 rounded-sm border border-amber-400 flex items-center justify-center opacity-90 relative overflow-hidden">
                                                    <div className="absolute w-full h-[1px] bg-amber-600 top-1/2"></div>
                                                    <div className="absolute h-full w-[1px] bg-amber-600 left-1/2"></div>
                                                    <div className="absolute w-4 h-4 rounded-full border border-amber-600"></div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="font-bold text-md tracking-wider italic opacity-90">{card.brand}</span>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex justify-between items-end">
                                            <div className="font-mono tracking-widest text-lg text-slate-100 shadow-black drop-shadow-md">
                                                •••• •••• •••• {card.cardNumber.slice(-4)}
                                            </div>
                                            <div className={`h-2 w-2 rounded-full ${card.isActive ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-red-500"}`}></div>
                                        </div>
                                        {/* Status Text Overlay */}
                                        {!card.isActive && (
                                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                                                <span className="text-xs font-bold uppercase tracking-widest text-red-200 flex items-center border border-red-500 px-3 py-1 rounded bg-black/50">
                                                    <Ban className="w-4 h-4 mr-2" /> Bloqueado
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Security & Actions */}
                    <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Ações de Segurança</h4>
                        <div className="bg-white rounded-lg border shadow-sm divide-y">
                            <div className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-colors cursor-pointer" onClick={handleResetPin}>
                                <div className="flex items-center text-sm text-slate-700 font-medium">
                                    <div className="p-2 bg-slate-100 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors rounded-full mr-3 text-slate-500"><ShieldAlert className="h-4 w-4" /></div>
                                    Resetar PIN
                                    <span className="text-[10px] text-slate-400 font-normal ml-2 hidden group-hover:inline-block">Enviar novo PIN via SMS</span>
                                </div>
                                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">Executar</Button>
                            </div>
                            <div className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-colors cursor-pointer" onClick={handleFreezeUser}>
                                <div className="flex items-center text-sm text-slate-700 font-medium">
                                    <div className="p-2 bg-slate-100 group-hover:bg-red-100 group-hover:text-red-600 transition-colors rounded-full mr-3 text-slate-500"><Ban className="h-4 w-4" /></div>
                                    Congelar Usuário
                                    <span className="text-[10px] text-slate-400 font-normal ml-2 hidden group-hover:inline-block">Suspender acesso temporário</span>
                                </div>
                                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">Executar</Button>
                            </div>
                            {user.kycStatus !== "VERIFIED" && (
                                <div className="p-4 flex items-center justify-between bg-emerald-50/50 hover:bg-emerald-50 transition-colors cursor-pointer" onClick={handleVerifyKYC}>
                                    <div className="flex items-center text-sm text-emerald-900 font-medium">
                                        <div className="p-2 bg-emerald-100 rounded-full mr-3 text-emerald-600"><CheckCircle className="h-4 w-4" /></div>
                                        Aprovar KYC
                                    </div>
                                    <Button variant="ghost" size="sm" className="text-emerald-700 hover:text-emerald-800 hover:bg-emerald-100">Confirmar</Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}


