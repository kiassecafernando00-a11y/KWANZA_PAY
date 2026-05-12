"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Search, Settings, User, LogOut, ChevronDown } from "lucide-react";
import { logoutAction } from "@/app/actions/logout";

interface HeaderProps {
    user: {
        name: string | null;
        email: string | null;
        avatarUrl: string | null;
        role: string;
    } | null;
}

export function Header({ user }: HeaderProps) {
    const pathname = usePathname();

    const getPageTitle = (path: string) => {
        if (path === "/dashboard") return "Visão Geral";
        if (path.includes("/settings")) return "Definições";
        if (path.includes("/wallet")) return "Minha Carteira";
        if (path.includes("/transfer")) return "Transferências";
        if (path.includes("/deposit")) return "Depósitos";
        if (path.includes("/withdraw")) return "Levantamentos";
        return "Dashboard";
    };

    return (
        <header className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-6 py-4 shadow-sm transition-colors">
            {/* Left: Page Title / Breadcrumb */}
            <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {getPageTitle(pathname)}
                </h2>
            </div>

            {/* Right: Actions & Profile */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-900 dark:hover:text-white">
                    <Search className="h-5 w-5" />
                </Button>

                <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-900 dark:hover:text-white relative">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-950" />
                </Button>

                <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-2" />

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-auto gap-3 rounded-full pl-2 pr-4 hover:bg-slate-100 dark:hover:bg-slate-800">
                            <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-700">
                                <AvatarImage src={user?.avatarUrl || ""} alt={user?.name || "User"} className="object-cover" />
                                <AvatarFallback className="bg-indigo-100 text-indigo-700 font-bold">
                                    {user?.name?.charAt(0) || "U"}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col items-start text-sm">
                                <span className="font-semibold text-slate-900 dark:text-white leading-none">
                                    {user?.name || "Usuário"}
                                </span>
                            </div>
                            <ChevronDown className="h-4 w-4 text-slate-500" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">{user?.name}</p>
                                <p className="text-xs leading-none text-muted-foreground">
                                    {user?.email}
                                </p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem asChild>
                                <Link href="/settings" className="cursor-pointer">
                                    <User className="mr-2 h-4 w-4" />
                                    <span>Meu Perfil</span>
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/settings" className="cursor-pointer">
                                    <Settings className="mr-2 h-4 w-4" />
                                    <span>Definições</span>
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20">
                            <form action={logoutAction} className="w-full">
                                <button type="submit" className="flex w-full items-center">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Sair da Conta</span>
                                </button>
                            </form>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
