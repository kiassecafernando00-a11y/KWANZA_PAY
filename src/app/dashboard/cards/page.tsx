"use client";

import { useEffect, useState } from "react";
import { createVirtualCard, getUserCards, fundCard, getCardSensitiveDetails, simulateCardTransaction, toggleCardStatus } from "@/app/actions/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Plus, Lock, Wallet, Loader2, ArrowRight, Eye, EyeOff, ShoppingCart, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/currency";

type Card = {
    id: string;
    brand: "VISA" | "MASTERCARD";
    cardNumber: string; // Masked by default
    expiryMonth: number;
    expiryYear: number;
    cvv: string; // Masked by default
    label: string | null;
    isActive: boolean;
    wallet: {
        currency: string;
        balance: string | number;
    };
};

export default function CardsPage() {
    const [cards, setCards] = useState<Card[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    // Funding State
    const [fundingCard, setFundingCard] = useState<Card | null>(null);
    const [fundingAmount, setFundingAmount] = useState("");
    const [fundingLoading, setFundingLoading] = useState(false);

    // Reveal State
    const [revealedCardId, setRevealedCardId] = useState<string | null>(null);
    const [sensitiveData, setSensitiveData] = useState<{ pan: string, cvv: string } | null>(null);

    // Simulation State
    const [simCard, setSimCard] = useState<Card | null>(null);
    const [simMerchant, setSimMerchant] = useState("Netflix");
    const [simAmount, setSimAmount] = useState("10");
    const [simCvv, setSimCvv] = useState("");
    const [simLoading, setSimLoading] = useState(false);

    async function fetchCards() {
        setLoading(true);
        const res = await getUserCards();
        if (res.success && res.data) {
            setCards(res.data as unknown as Card[]);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchCards();
    }, []);

    async function handleCreate(currency: "AOA" | "USD" | "EUR") {
        setCreating(true);
        const res = await createVirtualCard(currency);
        if (res.success) {
            await fetchCards();
        } else {
            alert(res.error);
        }
        setCreating(false);
    }

    async function handleFund() {
        if (!fundingCard || !fundingAmount) return;
        setFundingLoading(true);
        const res = await fundCard(fundingCard.id, parseFloat(fundingAmount));
        if (res.success) {
            setFundingCard(null);
            setFundingAmount("");
            await fetchCards();
            alert("Cartão carregado com sucesso!");
        } else {
            alert(res.error);
        }
        setFundingLoading(false);
    }

    async function handleReveal(cardId: string) {
        if (revealedCardId === cardId) {
            setRevealedCardId(null);
            setSensitiveData(null);
            return;
        }

        const res = await getCardSensitiveDetails(cardId);
        if (res.success && res.data) {
            setSensitiveData(res.data);
            setRevealedCardId(cardId);

            // Auto hide after 15s
            setTimeout(() => {
                setRevealedCardId(null);
                setSensitiveData(null);
            }, 15000);
        } else {
            alert("Erro ao revelar dados");
        }
    }

    async function handleSimulate() {
        if (!simCard) return;
        setSimLoading(true);
        // Use clean CVV input
        const res = await simulateCardTransaction(simCard.id, simMerchant, parseFloat(simAmount), simCvv);
        setSimLoading(false);

        if (res.success) {
            alert(`✅ Aprovado! Compra em ${simMerchant} realizada com sucesso.`);
            setSimCard(null); // Close
            await fetchCards(); // Refresh balance
        } else {
            alert(`❌ Recusado: ${res.error}`);
        }
    }

    async function handleToggleStatus(cardId: string, currentStatus: boolean, action: "FREEZE" | "UNFREEZE") {
        const res = await toggleCardStatus(cardId, action);
        if (res.success) {
            await fetchCards();
        } else {
            alert(res.error);
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in pb-20">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Cartões Virtuais</h1>
                    <p className="text-slate-500">Gerencie seus cartões Visa e Mastercard.</p>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button disabled={creating} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200">
                            {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                            Novo Cartão
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 bg-white border-slate-200 text-slate-900 shadow-xl">
                        <DropdownMenuItem onClick={() => handleCreate("AOA")} className="cursor-pointer hover:bg-slate-50 focus:bg-slate-50">
                            🇩🇪 Kwanza (Nacional)
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleCreate("USD")} className="cursor-pointer hover:bg-slate-50 focus:bg-slate-50">
                            🇺🇸 Dólar (Internacional)
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleCreate("EUR")} className="cursor-pointer hover:bg-slate-50 focus:bg-slate-50">
                            🇪🇺 Euro (Internacional)
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {cards.length === 0 && !loading && (
                    <div className="col-span-full text-center py-20 bg-slate-50 rounded-[2rem] border border-dashed border-slate-300">
                        <div className="bg-indigo-50 p-6 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                            <CreditCard className="h-10 w-10 text-indigo-500 opacity-80" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Sua carteira está vazia</h3>
                        <p className="text-slate-500 max-w-sm mx-auto">Crie seu primeiro cartão virtual agora para começar a fazer compras online com segurança.</p>
                    </div>
                )}

                {cards.map((card) => {
                    const isIntl = card.wallet?.currency !== "AOA";
                    const isRevealed = revealedCardId === card.id;
                    const displayPan = isRevealed && sensitiveData ? sensitiveData.pan.match(/.{1,4}/g)?.join(" ") : card.cardNumber;
                    const displayCvv = isRevealed && sensitiveData ? sensitiveData.cvv : "***";
                    const isFrozen = !card.isActive;

                    return (
                        <div key={card.id} className="group relative">
                            <div
                                className={cn(
                                    "relative h-56 rounded-2xl p-6 text-white shadow-xl transition-transform hover:scale-[1.02] flex flex-col justify-between overflow-hidden",
                                    isFrozen ? "grayscale opacity-80" : "", // Visual Frozen State
                                    card.brand === "VISA"
                                        ? isIntl ? "bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/30" : "bg-gradient-to-br from-blue-700 to-blue-500 shadow-blue-200"
                                        : isIntl ? "bg-gradient-to-br from-slate-900 via-black to-slate-900 border border-white/20" : "bg-gradient-to-br from-red-600 to-orange-500 shadow-orange-200"
                                )}
                            >
                                {/* Card Decoration */}
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

                                {/* Overlay for Frozen State */}
                                {isFrozen && (
                                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-20 flex items-center justify-center">
                                        <div className="bg-black/80 px-4 py-2 rounded-full border border-white/20 flex items-center gap-2">
                                            <Lock className="w-5 h-5 text-red-500" />
                                            <span className="font-bold tracking-widest text-red-100 uppercase text-sm">Bloqueado</span>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-between items-start z-10">
                                    <div>
                                        <span className="font-mono text-xs opacity-70 uppercase tracking-widest">{card.label || "KwanzaPay"}</span>
                                        {isIntl && <div className="mt-1 flex items-center gap-1 text-[10px] sm:text-xs bg-black/30 px-2 py-0.5 rounded-full w-fit border border-white/10">🌍 International</div>}
                                    </div>
                                    <span className="font-bold tracking-widest text-lg italic">{card.brand}</span>
                                </div>

                                <div className="z-10 relative">
                                    <div className="flex items-center space-x-2">
                                        <span className={cn("text-lg sm:text-xl md:text-2xl font-mono tracking-widest drop-shadow-md", isRevealed ? "text-white" : "text-white/90")}>
                                            {displayPan}
                                        </span>
                                    </div>
                                    {/* Eye Button Floating near PAN */}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleReveal(card.id); }}
                                        className="absolute -right-2 -top-2 p-2 hover:bg-white/10 rounded-full transition-colors text-white/50 hover:text-white"
                                    >
                                        {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>

                                <div className="flex justify-between items-end z-10">
                                    <div>
                                        <span className="text-[10px] uppercase text-white/50 block mb-1">Titular</span>
                                        <span className="font-medium tracking-wide text-sm truncate max-w-[120px]">MUNDO CRIAT</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] uppercase text-white/50 block mb-1">CVV / Validade</span>
                                        <div className="flex items-center gap-2 justify-end">
                                            <span className="font-mono text-xs text-yellow-300 font-bold">{displayCvv}</span>
                                            <span className="text-white/30">|</span>
                                            <span className="font-mono text-sm">{card.expiryMonth.toString().padStart(2, '0')}/{card.expiryYear.toString().slice(-2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Card Actions - Shown below card */}
                            <div className="mt-4 flex gap-3">
                                {isIntl && (
                                    <Button
                                        onClick={() => setFundingCard(card)}
                                        disabled={isFrozen}
                                        className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white shadow-md shadow-indigo-200 border-0 transition-all hover:scale-[1.02]"
                                    >
                                        <Wallet className="w-4 h-4 mr-2" />
                                        Carregar ({formatCurrency(Number(card.wallet?.balance || 0), card.wallet?.currency)})
                                    </Button>
                                )}
                                <Button
                                    onClick={() => setSimCard(card)}
                                    disabled={isFrozen}
                                    variant="outline"
                                    className="flex-1 bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 hover:border-emerald-300 transition-all shadow-sm shadow-emerald-100 disabled:opacity-50 disabled:grayscale"
                                >
                                    <ShoppingCart className="w-4 h-4 mr-2" />
                                    Testar
                                </Button>
                                <Button
                                    onClick={() => handleToggleStatus(card.id, card.isActive, isFrozen ? "UNFREEZE" : "FREEZE")}
                                    variant="outline"
                                    className={cn(
                                        "flex-1 border-slate-200 shadow-sm transition-all",
                                        isFrozen
                                            ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100 hover:border-red-300"
                                            : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    )}
                                >
                                    {isFrozen ? <Unlock className="w-4 h-4 mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
                                    {isFrozen ? "Desbloquear" : "Congelar"}
                                </Button>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Funding Dialog */}
            <Dialog open={!!fundingCard} onOpenChange={(o) => !o && setFundingCard(null)}>
                <DialogContent className="bg-white border-slate-200 text-slate-900 sm:max-w-md shadow-2xl">
                    <DialogHeader>
                        <DialogTitle>Carregar Cartão {fundingCard?.wallet?.currency}</DialogTitle>
                        <DialogDescription className="text-slate-500">
                            Utilize o saldo da sua carteira principal (AOA) para carregar este cartão internacional.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-700">Valor a Debitar (AOA)</Label>
                            <Input
                                type="number"
                                placeholder="Ex: 50.000"
                                className="bg-white border-slate-200 text-slate-900 text-lg font-bold placeholder:text-slate-400 focus:ring-indigo-600"
                                value={fundingAmount}
                                onChange={(e) => setFundingAmount(e.target.value)}
                            />
                            <p className="text-xs text-slate-500">
                                Valor estimado a receber: {fundingCard && fundingAmount ? formatCurrency(parseFloat(fundingAmount) * 0.0011, fundingCard.wallet.currency) : "---"}
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setFundingCard(null)} className="border-slate-200 text-slate-700 hover:bg-slate-50">Cancelar</Button>
                        <Button onClick={handleFund} disabled={fundingLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-emerald-200">
                            {fundingLoading ? <Loader2 className="animate-spin" /> : "Confirmar Recarga"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Simulation Dialog */}
            <Dialog open={!!simCard} onOpenChange={(o) => { if (!o) setSimCard(null); }}>
                <DialogContent className="bg-white text-slate-900 border-0 shadow-2xl">
                    <DialogHeader className="border-b border-slate-100 pb-4">
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <ShoppingCart className="w-6 h-6 text-indigo-600" />
                            Checkout Demo
                        </DialogTitle>
                        <DialogDescription className="text-slate-500">
                            Simule uma compra online como se estivesse na Amazon ou Netflix.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-700">Estabelecimento</Label>
                            <Input
                                value={simMerchant}
                                onChange={(e) => setSimMerchant(e.target.value)}
                                placeholder="Ex: Netflix, Uber..."
                                className="bg-white border-slate-200 text-slate-900"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-700">Valor ({simCard?.wallet?.currency})</Label>
                                <Input
                                    type="number"
                                    value={simAmount}
                                    onChange={(e) => setSimAmount(e.target.value)}
                                    className="bg-white border-slate-200 text-slate-900"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-700">CVV (Segurança)</Label>
                                <Input
                                    maxLength={3}
                                    placeholder="Ex: 123"
                                    value={simCvv}
                                    onChange={(e) => setSimCvv(e.target.value)}
                                    className={cn("bg-white border-slate-200 text-slate-900", simCvv.length === 3 ? "border-emerald-500 ring-1 ring-emerald-500" : "")}
                                />
                                <p className="text-[10px] text-slate-500">Olhe no cartão (clique no olho) para ver o código real.</p>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setSimCard(null)} className="text-slate-500 hover:text-slate-900">Cancelar</Button>
                        <Button onClick={handleSimulate} disabled={simLoading} className="bg-slate-900 hover:bg-slate-800 text-white">
                            {simLoading ? <Loader2 className="animate-spin mr-2" /> : "Pagar Agora"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}
