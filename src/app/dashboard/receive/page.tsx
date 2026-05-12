"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Link as LinkIcon, Smartphone, CreditCard, Copy, CheckCircle, ArrowRight } from "lucide-react";
import { createPaymentLink } from "@/app/actions/payment-links";

export default function ReceivePageWrapper() {
    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                    Receber Pagamentos
                </h1>
                <p className="text-slate-600 text-lg">Crie links instantâneos para receber via Multicaixa ou Cartão.</p>
            </div>

            <ReceiveForm />
        </div>
    );
}

function ReceiveForm() {
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // PASSING NULL: This triggers the Server Action to use the logged-in user (or fallback)
        const res = await createPaymentLink(null, Number(amount), description);
        setLoading(false);

        if (res.success) {
            setResult(res.data);
        } else {
            alert(res.message);
        }
    };

    return (
        <div className="grid lg:grid-cols-2 gap-8">
            {/* INPUT FORM */}
            <Card className="border-slate-200 shadow-lg bg-white h-fit ring-1 ring-slate-100">
                <CardHeader className="bg-slate-50 border-b border-slate-100 pb-6 rounded-t-xl">
                    <CardTitle className="flex items-center gap-2 text-slate-900 text-xl">
                        <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600 ring-1 ring-slate-200">
                            <LinkIcon className="w-5 h-5" />
                        </div>
                        Novo Link
                    </CardTitle>
                    <CardDescription className="text-slate-600 text-base">Defina o valor a cobrar.</CardDescription>
                </CardHeader>
                <CardContent className="pt-8 space-y-6">
                    <form onSubmit={handleCreate} className="space-y-6">
                        <div className="space-y-3">
                            <Label className="text-slate-700 font-bold text-lg">Valor (Kz)</Label>
                            <div className="relative">
                                <span className="absolute left-4 top-3.5 text-slate-400 font-bold text-lg">Kz</span>
                                <Input
                                    type="number"
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={e => setAmount(e.target.value)}
                                    className="pl-12 h-14 text-2xl font-bold text-slate-900 bg-white border-slate-300 focus:ring-indigo-500 shadow-sm"
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <Label className="text-slate-700 font-semibold text-base">Descrição</Label>
                            <Input
                                placeholder="Ex: Consultoria Técnica"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                className="h-12 text-lg text-slate-800 bg-white border-slate-300 focus:ring-indigo-500 shadow-sm"
                            />
                        </div>
                        <Button type="submit" className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-semibold shadow-md transition-all hover:scale-[1.02]" disabled={loading}>
                            {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <ArrowRight className="w-5 h-5 mr-2" />}
                            Gerar Link de Pagamento
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* RESULT CARD */}
            {result ? (
                <Card className="bg-slate-900 text-white border-0 shadow-2xl overflow-hidden relative ring-4 ring-indigo-500/20">
                    {/* Pattern */}
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                        <Smartphone className="w-64 h-64 transform -rotate-12" />
                    </div>

                    <CardHeader className="bg-slate-800/50 border-b border-white/5 pb-6">
                        <CardTitle className="text-emerald-400 flex items-center gap-3 text-xl">
                            <CheckCircle className="w-6 h-6" />
                            Pronto para Receber!
                        </CardTitle>
                        <CardDescription className="text-slate-400 text-base">
                            Envie estes dados ou a Ref. Multicaixa para seu cliente.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-8 pt-8 relative z-10">
                        {/* Highlights */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-center">
                                <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Valor Total</span>
                                <span className="block font-bold text-2xl text-white">{Number(result.amount).toLocaleString('pt-AO')} Kz</span>
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-center">
                                <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Entidade</span>
                                <span className="block font-bold text-2xl text-white">{result.entity}</span>
                            </div>
                        </div>

                        {/* Reference - HERO SECTION */}
                        <div className="bg-indigo-600 rounded-2xl p-6 shadow-lg transform scale-105 border border-indigo-400/30 text-center space-y-2">
                            <span className="block text-indigo-200 text-sm uppercase tracking-widest font-semibold">Referência Multicaixa</span>
                            <div className="text-4xl font-mono font-bold text-white tracking-widest drop-shadow-md select-all">
                                {result.reference.replace(/(\d{3})(?=\d)/g, '$1 ')}
                            </div>
                            <p className="text-xs text-indigo-200 mt-2">Pagamento por Serviços / Compras</p>
                        </div>

                        {/* Link */}
                        <div className="space-y-3 pt-2">
                            <Label className="text-slate-400 text-xs uppercase tracking-wider font-bold">Ou envie o link direto</Label>
                            <div className="flex gap-0 relative">
                                <Input
                                    readOnly
                                    value={`https://kwanzapay.ao/pay/${result.transactionId}`}
                                    className="bg-black/30 border-white/10 text-emerald-400 font-mono text-sm pl-4 pr-12 h-12 rounded-r-none focus:ring-0"
                                />
                                <Button className="h-12 rounded-l-none bg-emerald-600 hover:bg-emerald-500 text-white px-6 font-bold">
                                    <Copy className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                // EMPTY STATE
                <div className="flex items-center justify-center border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 min-h-[400px]">
                    <div className="text-center space-y-4 max-w-xs">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm ring-1 ring-slate-200">
                            <CreditCard className="w-10 h-10 text-slate-300" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-slate-900 font-bold text-lg">Aguardando Criação</h3>
                            <p className="text-slate-500 leading-relaxed">Preencha o valor ao lado para gerar seus dados de recebimento.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
