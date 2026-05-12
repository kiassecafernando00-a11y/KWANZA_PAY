"use client";

import { useEffect, useState } from "react";
import { getUserWallets, createWallet, WalletData } from "@/app/actions/wallet";
import { Button } from "@/components/ui/button";
import { Plus, Wallet as WalletIcon, RefreshCw, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { cn } from "@/lib/utils";

export default function WalletPage() {
    const [wallets, setWallets] = useState<WalletData[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState<string | null>(null);

    async function fetchWallets() {
        setLoading(true);
        const res = await getUserWallets();
        if (res.success && res.data) {
            setWallets(res.data);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchWallets();
    }, []);

    async function handleCreateWallet(currency: "USD" | "EUR") {
        setCreating(currency);
        await createWallet(currency);
        await fetchWallets();
        setCreating(null);
    }

    const aoaWallet = wallets.find(w => w.currency === "AOA");
    const usdWallet = wallets.find(w => w.currency === "USD");
    const eurWallet = wallets.find(w => w.currency === "EUR");

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Minha Carteira</h1>
                <p className="text-muted-foreground">Gerencie seus saldos em múltiplas moedas.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* AOA CARD (Primary) - Amber/Orange Gradient */}
                <div className="relative overflow-hidden rounded-2xl border-none bg-gradient-to-br from-amber-500 to-orange-600 p-6 shadow-lg group">
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-white drop-shadow-md">Kwanza (AOA)</span>
                        <div className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
                            <WalletIcon className="h-4 w-4 text-white" />
                        </div>
                    </div>
                    <div className="mt-4 relative z-10">
                        {loading ? (
                            <div className="h-9 w-32 animate-pulse rounded bg-white/20"></div>
                        ) : (
                            <div className="text-3xl font-black text-white tracking-tight drop-shadow-sm">
                                {formatCurrency(aoaWallet?.balance || 0, "AOA")}
                            </div>
                        )}
                        <p className="text-xs text-amber-100 mt-2 font-medium">Conta Principal</p>
                    </div>
                    {/* Decorative blur */}
                    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/20 rounded-full blur-2xl group-hover:bg-white/30 transition-all" />
                </div>

                {/* USD CARD - Blue/Cyan Gradient */}
                <div className="relative overflow-hidden rounded-2xl border-none bg-gradient-to-br from-blue-600 to-cyan-500 p-6 shadow-lg flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-white drop-shadow-md">Dólar (USD)</span>
                        {usdWallet ? (
                            <span className="text-xs rounded-full bg-white/20 text-white px-2 py-0.5 backdrop-blur-sm">Ativo</span>
                        ) : (
                            <Button
                                disabled={!!creating}
                                onClick={() => handleCreateWallet("USD")}
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs border border-white/30 bg-white/10 text-white hover:bg-white hover:text-blue-600 rounded-lg backdrop-blur-sm transition-all"
                            >
                                {creating === "USD" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3 mr-1" />}
                                Ativar
                            </Button>
                        )}
                    </div>
                    <div className="mt-4 relative z-10">
                        {usdWallet ? (
                            <div className="text-3xl font-black text-white tracking-tight drop-shadow-sm">
                                {formatCurrency(usdWallet.balance, "USD")}
                            </div>
                        ) : (
                            <p className="text-sm text-blue-100 font-medium">Ative para transações internacionais.</p>
                        )}
                    </div>
                    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-xl" />
                </div>

                {/* EUR CARD - Indigo/Purple Gradient */}
                <div className="relative overflow-hidden rounded-2xl border-none bg-gradient-to-br from-indigo-600 to-purple-600 p-6 shadow-lg flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-white drop-shadow-md">Euro (EUR)</span>
                        {eurWallet ? (
                            <span className="text-xs rounded-full bg-white/20 text-white px-2 py-0.5 backdrop-blur-sm">Ativo</span>
                        ) : (
                            <Button
                                disabled={!!creating}
                                onClick={() => handleCreateWallet("EUR")}
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs border border-white/30 bg-white/10 text-white hover:bg-white hover:text-indigo-600 rounded-lg backdrop-blur-sm transition-all"
                            >
                                {creating === "EUR" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3 mr-1" />}
                                Ativar
                            </Button>
                        )}
                    </div>
                    <div className="mt-4 relative z-10">
                        {eurWallet ? (
                            <div className="text-3xl font-black text-white tracking-tight drop-shadow-sm">
                                {formatCurrency(eurWallet.balance, "EUR")}
                            </div>
                        ) : (
                            <p className="text-sm text-indigo-100 font-medium">Ative para transações na Europa.</p>
                        )}
                    </div>
                    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-xl" />
                </div>
            </div>

            <div className="bg-muted/40 rounded-xl p-8 text-center">
                <p className="text-muted-foreground mb-4">Carregue sua carteira para começar a usar.</p>
                <Button size="lg" className="font-bold shadow-xl hover:scale-105 active:scale-95 transition-all">
                    <Plus className="mr-2 h-5 w-5" />
                    Carregar Saldo (Depósito)
                </Button>
            </div>
        </div>
    );
}
