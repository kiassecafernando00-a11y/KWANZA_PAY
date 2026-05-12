"use client";

import { useState } from "react";
import { sendMoneyP2P } from "@/app/actions/transfer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Send, CheckCircle2 } from "lucide-react";

export default function TransferPage() {
    const [phone, setPhone] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    async function handleTransfer(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        // Quick confirmation
        if (!confirm(`Confirma o envio de ${amount} AOA para ${phone}?`)) {
            setLoading(false);
            return;
        }

        const res = await sendMoneyP2P(phone, Number(amount));
        if (res.success) {
            setSuccess(true);
            setPhone("");
            setAmount("");
        } else {
            alert(res.error);
        }
        setLoading(false);
    }

    if (success) {
        return (
            <div className="max-w-md mx-auto text-center space-y-6 pt-10">
                <div className="flex justify-center text-green-500">
                    <CheckCircle2 className="h-20 w-20" />
                </div>
                <h2 className="text-2xl font-bold text-green-700">Enviado com Sucesso!</h2>
                <p className="text-muted-foreground">O beneficiário receberá o valor instantaneamente.</p>
                <Button onClick={() => setSuccess(false)} variant="outline">Nova Transferência</Button>
            </div>
        )
    }

    return (
        <div className="max-w-xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Enviar Dinheiro (P2P)</h1>
                <p className="text-slate-500">Transfira instantaneamente para qualquer usuário KwanzaPay.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                <form onSubmit={handleTransfer} className="space-y-6">
                    <div className="space-y-2">
                        <Label className="text-slate-700">Número de Telefone do Beneficiário</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">+244</span>
                            <Input
                                type="tel"
                                placeholder="9xx xxx xxx"
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                                required
                                className="pl-16 text-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-600 focus:border-indigo-600 h-14 rounded-xl"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-slate-700">Valor (AOA)</Label>
                        <Input
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            min={1}
                            required
                            className="text-lg font-bold bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-600 focus:border-indigo-600 h-14 rounded-xl"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-slate-700">Nota (Opcional)</Label>
                        <Input
                            placeholder="Ex: Jantar de ontem"
                            className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-600 focus:border-indigo-600 rounded-xl"
                        />
                    </div>

                    <Button type="submit" className="w-full font-bold h-14 text-lg bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:scale-[1.01] transition-all rounded-xl text-white shadow-md shadow-indigo-200 border-0" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin mr-2" /> : <Send className="mr-2 h-5 w-5" />}
                        {loading ? "Processando..." : "Confirmar Envio"}
                    </Button>
                </form>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl text-sm text-slate-600 flex items-center gap-3">
                <div className="bg-indigo-100 p-2 rounded-full text-indigo-600">
                    <CheckCircle2 className="h-4 w-4" />
                </div>
                <p>Transferências entre contas KwanzaPay são <strong>gratuitas</strong> e processadas em tempo real.</p>
            </div>
        </div>
    );
}
