import Link from "next/link";
import { ShieldAlert, Users, LayoutDashboard, FileText, Activity, LogOut, Settings, Megaphone, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full inset-y-0 z-50">
                <div className="h-16 flex items-center px-6 border-b border-white/10">
                    <ShieldAlert className="h-6 w-6 text-red-500 mr-2" />
                    <span className="font-bold text-lg tracking-wider">KwanzaPay <span className="text-red-500">ADMIN</span></span>
                </div>

                <nav className="flex-1 py-6 px-3 space-y-1">
                    <Link href="/admin" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <LayoutDashboard className="h-5 w-5 mr-3 text-slate-400" />
                        Dashboard
                    </Link>
                    <Link href="/admin/users" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <Users className="h-5 w-5 mr-3 text-slate-400" />
                        Usuários
                    </Link>
                    <Link href="/admin/transactions" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <FileText className="h-5 w-5 mr-3 text-slate-400" />
                        Transações
                    </Link>
                    <Link href="/admin/settings" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <Settings className="h-5 w-5 mr-3 text-slate-400" />
                        Definições
                    </Link>
                    <Link href="/admin/marketing" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <Megaphone className="h-5 w-5 mr-3 text-slate-400" />
                        Marketing & Conteúdo
                    </Link>
                    <Link href="/admin/kyc" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <ShieldAlert className="h-5 w-5 mr-3 text-slate-400" />
                        Aprovações KYC
                    </Link>
                    <Link href="/admin/audit" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <Activity className="h-5 w-5 mr-3 text-slate-400" />
                        Auditoria (Logs)
                    </Link>
                    <Link href="/admin/chat" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white hover:bg-white/10 transition-colors">
                        <MessageSquare className="h-5 w-5 mr-3 text-slate-400" />
                        Suporte (Chat)
                    </Link>
                </nav>

                <div className="p-4 border-t border-white/10">
                    <Link href="/dashboard">
                        <Button variant="outline" className="w-full justify-start text-white border-white/20 hover:bg-white/10 bg-transparent">
                            <LogOut className="h-4 w-4 mr-2" />
                            Sair do Admin
                        </Button>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8">
                {children}
            </main>
        </div>
    );
}
