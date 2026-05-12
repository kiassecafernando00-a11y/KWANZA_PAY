"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, Activity, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface DashboardViewProps {
    stats: {
        totalUsers: number;
        totalTransactions: number;
        totalVolume: number;
        newUsers: number;
    };
    chartData: { date: string; amount: number }[];
}

export function DashboardView({ stats, chartData }: DashboardViewProps) {
    const maxVal = Math.max(...chartData.map(d => d.amount), 100);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Visão Geral</h1>
                    <p className="text-slate-500">Acompanhe o desempenho do KwanzaPay em tempo real.</p>
                </div>
                <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium text-emerald-700">Sistema Operacional</span>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Volume Total"
                    value={`${stats.totalVolume.toLocaleString('pt-AO')} Kz`}
                    icon={DollarSign}
                    trend="+12.5%"
                    color="indigo"
                />
                <StatCard
                    title="Usuários Ativos"
                    value={stats.totalUsers.toString()}
                    icon={Users}
                    trend={`+${stats.newUsers} este mês`}
                    color="blue"
                />
                <StatCard
                    title="Transações"
                    value={stats.totalTransactions.toString()}
                    icon={Activity}
                    trend="Diário"
                    color="purple"
                />
                <StatCard
                    title="Crescimento"
                    value={`${stats.newUsers}`}
                    subtitle="Novos Registros"
                    icon={TrendingUp}
                    trend="Mensal"
                    color="emerald"
                />
            </div>

            {/* Charts Section */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Volume Chart */}
                <Card className="lg:col-span-2 border-slate-200 shadow-sm">
                    <CardHeader>
                        <CardTitle>Volume de Transações (7 Dias)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] flex items-end justify-between gap-2 pt-8">
                            {chartData.map((d, i) => {
                                const heightPercentage = (d.amount / maxVal) * 100;
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                        <div className="relative w-full flex items-end justify-center h-full">
                                            {/* Tooltip */}
                                            <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-xs py-1 px-2 rounded whitespace-nowrap z-10 pointer-events-none">
                                                {d.amount.toLocaleString()} Kz
                                            </div>

                                            {/* Bar */}
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${heightPercentage}%` }}
                                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                                className="w-full max-w-[40px] bg-indigo-500 rounded-t-sm group-hover:bg-indigo-600 transition-colors relative"
                                            >
                                                {/* Gradient Overlay */}
                                                <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-black/20 to-transparent" />
                                            </motion.div>
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">{d.date}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions / Recent Activity Placeholder */}
                <Card className="border-slate-200 shadow-sm bg-slate-900 text-white">
                    <CardHeader>
                        <CardTitle className=" text-indigo-400">Status do sistema</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                <span className="text-slate-400 text-sm">Banco de Dados</span>
                                <span className="text-emerald-400 text-sm font-bold">Conectado</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                <span className="text-slate-400 text-sm">ProxyPay API</span>
                                <span className="text-orange-400 text-sm font-bold">Mock Mode</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                <span className="text-slate-400 text-sm">Versão</span>
                                <span className="text-white text-sm font-bold">v1.2.0-beta</span>
                            </div>
                        </div>

                        <div className="p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                            <h4 className="font-bold text-indigo-200 text-sm mb-1">Dica de Admin</h4>
                            <p className="text-indigo-300/80 text-xs">
                                Use a aba "Definições" para configurar as taxas de câmbio e taxas de saque.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function StatCard({ title, value, subtitle, icon: Icon, trend, color }: any) {
    const colorMap: any = {
        indigo: "bg-indigo-500 text-indigo-50",
        blue: "bg-blue-500 text-blue-50",
        purple: "bg-purple-500 text-purple-50",
        emerald: "bg-emerald-500 text-emerald-50",
    };

    return (
        <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${colorMap[color]}`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    {trend && (
                        <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                            <ArrowUpRight className="w-3 h-3" />
                            {trend}
                        </div>
                    )}
                </div>
                <div className="space-y-1">
                    <h3 className="text-sm font-medium text-slate-500">{title}</h3>
                    <div className="text-2xl font-bold text-slate-900">{value}</div>
                    {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
                </div>
            </CardContent>
        </Card>
    );
}
