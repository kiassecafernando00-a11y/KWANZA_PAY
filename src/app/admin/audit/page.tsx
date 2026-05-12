"use client";

import { useEffect, useState } from "react";
import { getAuditLogs } from "@/app/actions/audit";
import { Shield, Clock, User, Activity } from "lucide-react";

interface AuditLogEntry {
    id: string;
    createdAt: Date;
    action: string;
    details: any;
    ipAddress: string | null;
    user: {
        name: string | null;
        email: string | null;
    } | null;
}

export default function AdminAuditPage() {
    const [logs, setLogs] = useState<AuditLogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchLogs() {
            const res = await getAuditLogs();
            if (res.success && res.data) {
                setLogs(res.data);
            }
            setLoading(false);
        }
        fetchLogs();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">Registos de Auditoria</h1>

            <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-medium">
                        <tr>
                            <th className="px-6 py-3">Data</th>
                            <th className="px-6 py-3">Utilizador</th>
                            <th className="px-6 py-3">Ação</th>
                            <th className="px-6 py-3">Detalhes</th>
                            <th className="px-6 py-3">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-mono text-slate-500">
                                    {new Date(log.createdAt).toLocaleString('pt-AO')}
                                </td>
                                <td className="px-6 py-4 font-medium text-slate-900">
                                    {log.user?.name || log.user?.email || "N/A"}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-500 max-w-xs truncate">
                                    {JSON.stringify(log.details)}
                                </td>
                                <td className="px-6 py-4 font-mono text-xs text-slate-400">
                                    {log.ipAddress || "-"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {logs.length === 0 && !loading && (
                    <div className="p-8 text-center text-slate-500">
                        Nenhum registo encontrado.
                    </div>
                )}
            </div>
        </div>
    );
}
