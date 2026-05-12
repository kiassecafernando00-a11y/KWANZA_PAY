"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Wallet,
    ArrowRightLeft,
    Download,
    FileText,
    LogOut,
    CreditCard,
    ShieldCheck,
    Settings,
    Smartphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/actions/logout";
import { cn } from "@/lib/utils"; // Assuming you have a cn utility, otherwise standard string concat works

export function Sidebar() {
    const pathname = usePathname();

    // logoutAction handles the redirect on the server side

    const messagges = [
        { name: "Visão Geral", icon: LayoutDashboard, href: "/dashboard" },
        { name: "Minha Carteira", icon: Wallet, href: "/dashboard/wallet" },
        { name: "Depositar (Kz)", icon: CreditCard, href: "/dashboard/deposit" },
        { name: "Receber (Link)", icon: Smartphone, href: "/dashboard/receive" },
        { name: "Enviar (P2P)", icon: ArrowRightLeft, href: "/dashboard/transfer" },
        { name: "Levantar (IBAN)", icon: Download, href: "/dashboard/withdraw" },
        { name: "Extrato", icon: FileText, href: "/dashboard/transactions" },
        { name: "Cartões Virtuais", icon: CreditCard, href: "/dashboard/cards" },
        { name: "Definições", icon: Settings, href: "/settings" },
    ];

    const securityLinks = [
        { name: "Verificação (KYC)", icon: ShieldCheck, href: "/dashboard/kyc" },
        { name: "Segurança (2FA)", icon: Settings, href: "/settings/security" },
    ];

    const isActive = (href: string) => {
        if (href === "/dashboard") {
            return pathname === href;
        }
        return pathname.startsWith(href);
    };

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-slate-900 transition-transform text-white">
            <div className="flex h-16 items-center border-b border-white/10 px-6">
                <h1 className="text-2xl font-black tracking-tight text-white">
                    Kwanza<span className="text-indigo-500">Pay</span>
                </h1>
            </div>

            <div className="flex h-[calc(100vh-4rem)] flex-col justify-between overflow-y-auto px-4 py-6">
                <ul className="space-y-2 font-medium">
                    {messagges.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        "flex items-center rounded-xl p-3 transition-all group",
                                        active
                                            ? "bg-indigo-500/10 text-indigo-400"
                                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                                    )}
                                >
                                    <item.icon
                                        className={cn(
                                            "h-5 w-5 transition-colors",
                                            active
                                                ? "text-indigo-400"
                                                : "text-slate-500 group-hover:text-white"
                                        )}
                                    />
                                    <span className="ms-3">{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}

                    <li className="border-t border-white/10 my-4 pt-4">
                        <span className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider">
                            Segurança
                        </span>
                    </li>

                    {securityLinks.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        "flex items-center rounded-xl p-3 transition-all group",
                                        active
                                            ? "bg-indigo-500/10 text-indigo-400"
                                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                                    )}
                                >
                                    <item.icon
                                        className={cn(
                                            "h-5 w-5 transition-colors",
                                            active
                                                ? "text-indigo-400"
                                                : "text-slate-500 group-hover:text-white"
                                        )}
                                    />
                                    <span className="ms-3">{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                <form action={logoutAction}>
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl mt-6"
                    >
                        <LogOut className="mr-2 h-5 w-5" />
                        Sair da Conta
                    </Button>
                </form>
            </div>
        </aside>
    );
}
