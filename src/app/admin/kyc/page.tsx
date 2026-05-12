"use client";

import { useEffect, useState } from "react";
import { getPendingKYC, approveKYC, rejectKYC } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Check, X, Eye, FileText } from "lucide-react";

export default function AdminKYCPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    async function fetchPending() {
        setLoading(true);
        const res = await getPendingKYC();
        if (res.success && res.data) {
            setUsers(res.data);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchPending();
    }, []);

    async function handleApprove(id: string) {
        if (!confirm("Aprovar este utilizador?")) return;
        await approveKYC(id);
        fetchPending();
    }

    async function handleReject(id: string) {
        if (!confirm("Rejeitar este utilizador?")) return;
        await rejectKYC(id);
        fetchPending();
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">Fila de Verificação (KYC)</h1>

            {users.length === 0 && !loading && (
                <p className="text-slate-500">Nenhum pedido pendente.</p>
            )}

            <div className="grid gap-4">
                {users.map((user) => (
                    <div key={user.id} className="bg-white p-6 rounded-lg shadow border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h3 className="font-bold text-lg">{user.name}</h3>
                            <p className="text-sm text-slate-500">{user.phoneNumber}</p>
                            <div className="flex gap-2 mt-2">
                                {user.documents.map((doc: any) => (
                                    <a key={doc.id} href={doc.url} target="_blank" className="flex items-center text-xs bg-slate-100 px-2 py-1 rounded hover:bg-slate-200 text-blue-600">
                                        <FileText className="h-3 w-3 mr-1" />
                                        {doc.type}
                                    </a>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button onClick={() => handleReject(user.id)} size="sm" variant="destructive" className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200">
                                <X className="h-4 w-4 mr-1" /> Rejeitar
                            </Button>
                            <Button onClick={() => handleApprove(user.id)} size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                                <Check className="h-4 w-4 mr-1" /> Aprovar
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
