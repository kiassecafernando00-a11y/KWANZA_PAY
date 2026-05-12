"use client";

import { useEffect, useState } from "react";
import { getUserTransactions } from "@/app/actions/transaction";
import { getUserProfile } from "@/app/actions/user";
import { formatCurrency } from "@/lib/currency";
import { RefreshCw, Layers, FileDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Define locally to match action return
type Transaction = {
    id: string;
    type: string;
    amount: number;
    currency: string;
    status: string;
    description: string | null;
    reference: string | null;
    createdAt: string;
};

type UserProfile = {
    name: string | null;
    email: string | null;
    phoneNumber: string;
};

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    async function fetchData() {
        setLoading(true);
        // Parallel fetch for speed
        const [txRes, userRes] = await Promise.all([
            getUserTransactions(),
            getUserProfile()
        ]);

        if (txRes.success && txRes.data) {
            setTransactions(txRes.data);
        }
        if (userRes.success && userRes.data) {
            setUser(userRes.data);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchData();
    }, []);

    const filteredTransactions = transactions.filter(tx =>
        tx.description?.toLowerCase().includes(search.toLowerCase()) ||
        tx.reference?.toLowerCase().includes(search.toLowerCase())
    );

    const downloadPDF = () => {
        const doc = new jsPDF();

        // Brand Header
        doc.setFillColor(79, 70, 229); // Indigo 600
        doc.rect(0, 0, 210, 40, "F");

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("KwanzaPay", 14, 20);

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text("Extrato Consolidado", 14, 28);

        // Account Holder Info
        doc.setTextColor(51, 65, 85); // Slate 700
        doc.setFontSize(10);

        if (user) {
            doc.setFont("helvetica", "bold");
            doc.text("Dados do Cliente:", 14, 50);
            doc.setFont("helvetica", "normal");
            doc.text(`Nome: ${user.name}`, 14, 56);
            doc.text(`Conta/Telefone: ${user.phoneNumber}`, 14, 62);
            doc.text(`Email: ${user.email || "N/A"}`, 14, 68);
        }

        // Statement Details
        doc.setFont("helvetica", "bold");
        doc.text("Resumo do Extrato:", 120, 50);
        doc.setFont("helvetica", "normal");
        doc.text(`Data de Emissão: ${new Date().toLocaleString("pt-AO")}`, 120, 56);
        doc.text(`Total de Movimentos: ${filteredTransactions.length}`, 120, 62);

        // Table
        const tableData = filteredTransactions.map(tx => [
            new Date(tx.createdAt).toLocaleDateString("pt-AO"),
            tx.description || "Sem descrição",
            tx.reference || "-",
            tx.type === 'DEPOSIT' ? 'Depósito' : tx.type === 'WITHDRAWAL' ? 'Levantamento' : 'Transferência',
            formatCurrency(tx.amount, tx.currency)
        ]);

        autoTable(doc, {
            startY: 80,
            head: [['Data', 'Descrição', 'Referência', 'Tipo', 'Valor']],
            body: tableData,
            headStyles: { fillColor: [79, 70, 229], textColor: 255 }, // Indigo-600 headers
            alternateRowStyles: { fillColor: [249, 250, 251] }, // Gray-50 rows
            styles: { fontSize: 9, cellPadding: 3 },
            columnStyles: {
                4: { halign: 'right', fontStyle: 'bold' } // Value aligned right
            }
        });

        // Footer
        const pageCount = doc.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(`Página ${i} de ${pageCount}`, 196, 290, { align: 'right' });
            doc.text("Este documento foi gerado automaticamente pelo KwanzaPay.", 14, 290);
        }

        doc.save(`extrato_kwanzapay_${(user?.name || "cliente").replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Extrato</h1>
                    <p className="text-slate-500">Histórico detalhado de todas as suas transações.</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={downloadPDF} variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50">
                        <FileDown className="h-4 w-4 mr-2" />
                        Exportar PDF
                    </Button>
                    <Button onClick={fetchData} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200">
                        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                        Atualizar
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Pesquisar por descrição ou referência..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 border-slate-200 bg-slate-50 focus:bg-white transition-all"
                    />
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                {filteredTransactions.length === 0 && !loading ? (
                    <div className="p-16 text-center text-slate-400 flex flex-col items-center">
                        <div className="bg-slate-50 p-4 rounded-full mb-4">
                            <Layers className="h-8 w-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">Nenhuma transação encontrada</h3>
                        <p>Seus movimentos aparecerão aqui.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50/80 text-slate-500 font-medium border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">Descrição e Referência</th>
                                    <th className="px-6 py-4">Tipo</th>
                                    <th className="px-6 py-4">Data</th>
                                    <th className="px-6 py-4 text-right">Valor</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredTransactions.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">
                                                {tx.description || "Sem descrição"}
                                            </div>
                                            <div className="text-xs text-slate-400 font-mono mt-0.5">
                                                {tx.reference || "---"}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                                        ${tx.type === 'DEPOSIT' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                                    tx.type === 'WITHDRAWAL' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                        'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                                {tx.type === 'DEPOSIT' && "Depósito"}
                                                {tx.type === 'WITHDRAWAL' && "Levantamento"}
                                                {tx.type === 'TRANSFER' && "Transferência"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">
                                            {new Date(tx.createdAt).toLocaleDateString("pt-AO", {
                                                day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </td>
                                        <td className={`px-6 py-4 text-right font-bold font-mono text-base ${tx.amount > 0 && tx.type === 'DEPOSIT' ? "text-emerald-600" : "text-slate-900"}`}>
                                            {tx.type === 'DEPOSIT' ? "+" : "-"}
                                            {formatCurrency(tx.amount, tx.currency)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
