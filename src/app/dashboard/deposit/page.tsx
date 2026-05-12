"use client";

import { useState } from "react";
import { createDepositRequest, simulatePaymentSuccess } from "@/app/actions/deposit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/currency";
import { Loader2, CheckCircle2 } from "lucide-react";
import { MulticaixaReference } from "@/services/payment-gateway/multicaixa";

export default function DepositPage() {
    const [amount, setAmount] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [refData, setRefData] = useState<MulticaixaReference | null>(null);
    const [txId, setTxId] = useState<string | null>(null);
    const [simulating, setSimulating] = useState(false);
    const [success, setSuccess] = useState(false);
    const [method, setMethod] = useState<"EXPRESS" | "REFERENCE">("EXPRESS");

    async function handleGenerate(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        const val = parseFloat(amount);
        if (!val || val <= 0) {
            alert("Valor inválido");
            setLoading(false);
            return;
        }

        const res = await createDepositRequest(val);
        if (res.success && res.referenceData && res.transactionId) {
            setRefData(res.referenceData);
            setTxId(res.transactionId);
        } else {
            alert(res.error);
        }
        setLoading(false);
    }

    async function handleSimulatePayment() {
        if (!txId) return;
        setSimulating(true);
        const res = await simulatePaymentSuccess(txId);
        if (res.success) {
            setSuccess(true);
            setRefData(null);
            setAmount("");
        } else {
            alert(res.error);
        }
        setSimulating(false);
    }

    if (success) {
        return (
            <div className="max-w-md mx-auto text-center space-y-6 pt-10">
                <div className="flex justify-center text-green-500">
                    <CheckCircle2 className="h-20 w-20" />
                </div>
                <h2 className="text-2xl font-bold text-green-700">Depósito Confirmado!</h2>
                <p className="text-muted-foreground">O valor foi creditado na sua carteira KwanzaPay com sucesso.</p>
                <Button onClick={() => setSuccess(false)} variant="outline">Fazer novo depósito</Button>
            </div>
        )
    }

    return (
        <div className="max-w-xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Carregar Conta</h1>
                <p className="text-slate-500">Escolha o método para adicionar fundos à sua carteira.</p>
            </div>

            {!refData ? (
                <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                    <form onSubmit={handleGenerate} className="space-y-6">

                        <div className="space-y-2">
                            <Label className="text-slate-700">Método de Pagamento</Label>
                            <div className="grid grid-cols-2 gap-4">
                                <div
                                    onClick={() => setMethod("EXPRESS")}
                                    className={`p-4 rounded-xl text-center cursor-pointer transition-all border ${method === "EXPRESS" ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600" : "border-slate-200 bg-slate-50 hover:bg-slate-100"}`}
                                >
                                    <span className="font-bold text-slate-900 block">Multicaixa Express</span>
                                    <span className={`text-xs ${method === "EXPRESS" ? "text-indigo-600 font-medium" : "text-slate-500"}`}>Aprovar no Telemóvel</span>
                                </div>
                                <div
                                    onClick={() => setMethod("REFERENCE")}
                                    className={`p-4 rounded-xl text-center cursor-pointer transition-all border ${method === "REFERENCE" ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600" : "border-slate-200 bg-slate-50 hover:bg-slate-100"}`}
                                >
                                    <span className="font-bold text-slate-900 block">Referência</span>
                                    <span className={`text-xs ${method === "REFERENCE" ? "text-indigo-600 font-medium" : "text-slate-500"}`}>ATM / Internet Banking</span>
                                </div>
                            </div>
                        </div>

                        {method === "EXPRESS" && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label className="text-slate-700">Número de Telefone (Associado ao MCX)</Label>
                                <Input
                                    type="tel"
                                    placeholder="9xx xxx xxx"
                                    className="text-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-600 focus:border-indigo-600"
                                    required
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label className="text-slate-700">Valor a Depositar (AOA)</Label>
                            <Input
                                type="number"
                                placeholder="Ex: 5000"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                min={100}
                                required
                                className="text-lg font-bold bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-600 focus:border-indigo-600 h-14"
                            />
                        </div>

                        <Button type="submit" className="w-full font-bold h-14 text-lg bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:scale-[1.01] transition-all rounded-xl text-white shadow-md shadow-indigo-200" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : "Solicitar Pagamento"}
                        </Button>

                        <p className="text-xs text-center text-slate-500">
                            Ao clicar, receberá uma notificação no seu telemóvel para confirmar.
                        </p>
                    </form>
                </div>
            ) : (
                <div className="bg-white border border-slate-200 rounded-[2rem] p-0 overflow-hidden shadow-xl backdrop-blur-md">
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-8 border-b border-slate-100 text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 animate-pulse"></div>
                        <h3 className="text-indigo-600 font-bold uppercase tracking-wider text-sm mb-2">
                            {method === "EXPRESS" ? "Aguardando Aprovação" : "Dados para Pagamento"}
                        </h3>
                        <div className="text-5xl font-black text-slate-900 drop-shadow-sm">
                            {formatCurrency(refData.amount, "AOA")}
                        </div>
                        <p className="text-slate-500 text-sm mt-2 animate-pulse">
                            {method === "EXPRESS" ? "Abra o seu aplicativo Multicaixa Express..." : "Utilize os dados abaixo no Multicaixa/Internet Banking"}
                        </p>
                    </div>

                    <div className="p-8 space-y-6">
                        {method === "EXPRESS" ? (
                            <div className="flex flex-col items-center justify-center space-y-4">
                                <div className="h-16 w-16 bg-indigo-100 rounded-full flex items-center justify-center animate-bounce text-indigo-600">
                                    <span className="text-2xl">📱</span>
                                </div>
                                <div className="text-center space-y-1">
                                    <p className="text-slate-900 font-medium">Pedido enviado para o seu número.</p>
                                    <p className="text-sm text-slate-500">Confirme a transação de {formatCurrency(refData.amount, "AOA")}.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="bg-slate-50 flex flex-col items-center p-6 rounded-2xl border border-dashed border-slate-300">
                                    <div className="w-full flex justify-between items-center border-b border-slate-200 pb-4 mb-4">
                                        <span className="text-slate-500 text-sm">Entidade</span>
                                        <span className="text-2xl font-mono text-slate-900 tracking-widest">{refData.entity}</span>
                                    </div>
                                    <div className="w-full flex justify-between items-center">
                                        <span className="text-slate-500 text-sm">Referência</span>
                                        <span className="text-2xl font-mono text-indigo-600 tracking-widest font-bold">
                                            {refData.reference.replace(/(\d{3})(?=\d)/g, "$1 ")}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-xs text-center text-slate-500">
                                    Esta referência expira em 24 horas.
                                </p>
                            </div>
                        )}

                        <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col gap-3">
                            <Button
                                variant="outline"
                                className="w-full border-slate-200 hover:bg-slate-50 text-slate-700"
                                onClick={handleSimulatePayment} /* In real app, this would be refresh status */
                            >
                                <Loader2 className="mr-2 h-4 w-4" />
                                {method === "EXPRESS" ? "Verificar Estado" : "Simular Pagamento (Demo)"}
                            </Button>

                            <p className="text-xs text-center text-slate-400">
                                O pagamento será processado automaticamente assim que confirmado pelo banco.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
