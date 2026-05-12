"use client";

import { useState } from "react";
import { requestWithdrawal } from "@/app/actions/withdrawal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Landmark, CheckCircle2 } from "lucide-react";

export default function WithdrawalPage() {
    const [iban, setIban] = useState("");
    const [beneficiary, setBeneficiary] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    async function handleWithdraw(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        const res = await requestWithdrawal(Number(amount), iban, beneficiary);
        if (res.success) {
            setSuccess(true);
            setIban("");
            setBeneficiary("");
            setAmount("");
        } else {
            alert(res.error);
        }
        setLoading(false);
    }

    // Helper to format IBAN AO06...
    const handleIbanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (val.length > 25) val = val.substring(0, 25);
        // Simple mask could go here, but raw for now
        setIban(val);
    };

    if (success) {
        return (
            <div className="max-w-md mx-auto text-center space-y-6 pt-10">
                <div className="flex justify-center text-green-500">
                    <CheckCircle2 className="h-20 w-20" />
                </div>
                <h2 className="text-2xl font-bold text-green-700">Pedido Submetido!</h2>
                <p className="text-muted-foreground">O levantamento será processado em até 48 horas úteis.</p>
                <Button onClick={() => setSuccess(false)} variant="outline">Novo Pedido</Button>
            </div>
        )
    }

    return (
        <div className="max-w-xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Levantamentos</h1>
                <p className="text-slate-500">Transfira o seu saldo KwanzaPay para uma conta bancária angolana.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                <form onSubmit={handleWithdraw} className="space-y-6">

                    <div className="space-y-2">
                        <Label className="text-slate-700">Banco de Destino</Label>
                        <select className="w-full h-14 rounded-xl bg-white border border-slate-200 text-slate-900 focus:ring-indigo-500 px-3 outline-none">
                            <option value="">Selecione o Banco</option>
                            <option value="BAI">Banco Angolano de Investimentos (BAI)</option>
                            <option value="BFA">Banco de Fomento Angola (BFA)</option>
                            <option value="BIC">Banco BIC</option>
                            <option value="ATL">Banco Millennium Atlântico</option>
                            <option value="SOL">Banco Sol</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-slate-700">IBAN (AO06...)</Label>
                        <Input
                            type="text"
                            placeholder="AO06 0000 0000 0000 0000 0000 0"
                            value={iban}
                            onChange={handleIbanChange}
                            required
                            className="font-mono uppercase text-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-500 h-14 rounded-xl"
                        />
                        <p className="text-xs text-slate-500">Confira atentamente os 25 dígitos do IBAN.</p>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-slate-700">Nome do Beneficiário</Label>
                        <Input
                            type="text"
                            placeholder="Nome Completo (Titular da Conta)"
                            value={beneficiary}
                            onChange={e => setBeneficiary(e.target.value)}
                            required
                            className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-500 h-14 rounded-xl"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-slate-700">Valor a Levantar (AOA)</Label>
                        <Input
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            min={100}
                            required
                            className="text-lg font-bold bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-indigo-500 h-14 rounded-xl"
                        />
                    </div>

                    <Button type="submit" className="w-full font-bold h-14 text-lg bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg hover:scale-[1.01] transition-all rounded-xl text-white shadow-md shadow-emerald-200 border-0" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin mr-2" /> : <Landmark className="mr-2 h-5 w-5" />}
                        {loading ? "A processar..." : "Confirmar Levantamento"}
                    </Button>
                </form>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl flex gap-4">
                <div className="text-amber-600">
                    <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="text-sm text-amber-900/80">
                    <p className="font-bold text-amber-700 mb-1">Importante</p>
                    <p>O nome do beneficiário deve corresponder ao titular da conta KwanzaPay. Levantamentos para terceiros podem ser rejeitados ou exigir verificação adicional de conformidade.</p>
                </div>
            </div>
        </div>
    );
}
