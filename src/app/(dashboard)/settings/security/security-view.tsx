"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Smartphone, Lock, AlertTriangle, CheckCircle, Key, FileKey, History, ArrowRight, Loader2 } from "lucide-react";
import { generateTwoFactorSecret, enableTwoFactor, disableTwoFactor } from "@/app/actions/security";
import { changePassword, changeTransactionPin } from "@/app/actions/credentials";
import { cn } from "@/lib/utils";
import { format, formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface AuditLogEntry {
    action: string;
    createdAt: Date;
    ipAddress: string | null;
}

interface SecurityViewProps {
    initialEnabled: boolean;
    lastLogin: { createdAt: Date; ipAddress: string | null } | null;
    recentLogs: AuditLogEntry[];
    lastPasswordChange: Date | null;
    lastPinChange: Date | null;
}

export function SecurityView({ initialEnabled, lastLogin, recentLogs, lastPasswordChange, lastPinChange }: SecurityViewProps) {
    const [isEnabled, setIsEnabled] = useState(initialEnabled);
    const [step, setStep] = useState<"IDLE" | "SETUP" | "VERIFY">("IDLE");
    const [qrCode, setQrCode] = useState("");
    const [secret, setSecret] = useState("");
    const [token, setToken] = useState("");
    const [loading, setLoading] = useState(false);

    // Dialog States
    const [isPasswordOpen, setIsPasswordOpen] = useState(false);
    const [isPinOpen, setIsPinOpen] = useState(false);
    const [dialogLoading, setDialogLoading] = useState(false);

    const formatDate = (date: Date) => {
        try {
            return format(new Date(date), "dd 'de' MMMM, HH:mm", { locale: ptBR });
        } catch (e) {
            return "Data inválida";
        }
    };

    const formatTimeAgo = (date: Date | null) => {
        if (!date) return "Nunca alterado";
        try {
            return "Há " + formatDistanceToNow(new Date(date), { locale: ptBR });
        } catch (e) {
            return "Data desconhecida";
        }
    };

    const getActionLabel = (action: string) => {
        const labels: Record<string, string> = {
            "LOGIN": "Login Realizado",
            "REGISTER": "Conta Criada",
            "CHANGE_PASSWORD": "Senha Alterada",
            "SET_PIN": "PIN Definido",
            "UPDATE_PROFILE": "Perfil Atualizado",
            "2FA_ENABLE": "2FA Ativado",
            "2FA_DISABLE": "2FA Desativado",
        };
        return labels[action] || action;
    };

    const startSetup = async () => {
        setLoading(true);
        const res = await generateTwoFactorSecret();
        setLoading(false);
        if (res.success && res.qrCodeUrl) {
            setQrCode(res.qrCodeUrl);
            setSecret(res.secret || "");
            setStep("SETUP");
        } else {
            alert(res.error || "Erro ao gerar QR Code");
        }
    };

    const handleEnable = async () => {
        if (token.length < 6) return;
        setLoading(true);
        const res = await enableTwoFactor(token);
        setLoading(false);
        if (res.success) {
            setIsEnabled(true);
            setStep("IDLE");
            alert("2FA Ativado com Sucesso!");
        } else {
            alert(res.error);
        }
    };

    const handleDisable = async () => {
        if (!confirm("Tem certeza que deseja desativar a proteção 2FA? Sua conta ficará menos segura.")) return;
        setLoading(true);
        const res = await disableTwoFactor();
        setLoading(false);
        if (res.success) {
            setIsEnabled(false);
        }
    };

    const onSubmitPassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setDialogLoading(true);
        const formData = new FormData(e.currentTarget);
        const res = await changePassword(null, formData);
        setDialogLoading(false);

        if (res?.error) {
            alert(res.error);
        } else {
            alert("Senha alterada com sucesso!");
            setIsPasswordOpen(false);
        }
    };

    const onSubmitPin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setDialogLoading(true);
        const formData = new FormData(e.currentTarget);
        const res = await changeTransactionPin(null, formData);
        setDialogLoading(false);

        if (res?.error) {
            alert(res.error);
        } else {
            alert("PIN definido com sucesso!");
            setIsPinOpen(false);
        }
    };

    return (
        <div className="container mx-auto max-w-5xl py-10 space-y-10">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Segurança da Conta</h1>
                <p className="text-slate-500 text-lg">Gerencie a proteção e acesso da sua conta KwanzaPay.</p>
            </div>

            {/* Status Overview */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 border-0 shadow-lg text-white">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-indigo-100 font-medium">Status de Segurança</CardDescription>
                        <CardTitle className="text-3xl font-bold flex items-center gap-2">
                            {isEnabled ? "Protegido" : "Vulnerável"}
                            {isEnabled ? <ShieldCheck className="w-8 h-8 opacity-80" /> : <AlertTriangle className="w-8 h-8 text-amber-300" />}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-2 bg-black/20 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-500 ${isEnabled ? 'w-full bg-emerald-400' : 'w-1/3 bg-amber-400'}`} />
                        </div>
                        <p className="text-xs mt-2 text-indigo-100 opacity-80">
                            {isEnabled
                                ? "Sua conta está usando o nível máximo de segurança."
                                : "Ative o 2FA para atingir 100% de proteção."}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Último Acesso</CardDescription>
                        <CardTitle className="text-xl">
                            {lastLogin ? formatDate(lastLogin.createdAt) : "Primeiro Acesso"}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            IP: {lastLogin?.ipAddress || "Desconhecido"}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Dispositivos Ativos</CardDescription>
                        <CardTitle className="text-xl">Sessão Atual</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Smartphone className="w-4 h-4" />
                            Navegador Web
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* 2FA Section - Enhanced Visuals */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-indigo-500" />
                        Autenticação Forte
                    </h2>

                    <Card className={cn(
                        "overflow-hidden transition-all duration-500 border-2",
                        isEnabled ? "border-emerald-500/50 shadow-emerald-500/10 shadow-lg" : "border-slate-200"
                    )}>
                        <div className="grid md:grid-cols-5 h-full">
                            <div className={cn(
                                "md:col-span-2 p-6 flex flex-col justify-between",
                                isEnabled ? "bg-emerald-500/10" : "bg-slate-50"
                            )}>
                                <div className="space-y-4">
                                    <div className={cn(
                                        "w-12 h-12 rounded-xl flex items-center justify-center mb-4",
                                        isEnabled ? "bg-emerald-100 text-emerald-600" : "bg-indigo-100 text-indigo-600"
                                    )}>
                                        <Smartphone className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-900">Autenticação 2FA</h3>
                                        <p className="text-sm text-slate-500 mt-1">
                                            Proteja o login e saques usando um aplicativo autenticador.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8">
                                    {isEnabled ? (
                                        <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1">Ativo</Badge>
                                    ) : (
                                        <Badge variant="outline" className="text-slate-500">Inativo</Badge>
                                    )}
                                </div>
                            </div>

                            <div className="md:col-span-3 p-8 bg-white flex flex-col justify-center">
                                {!isEnabled && step === "IDLE" && (
                                    <div className="text-center space-y-6">
                                        <div className="inline-flex items-center justify-center p-4 bg-amber-50 text-amber-600 rounded-full mb-2">
                                            <AlertTriangle className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800 text-lg">Proteção Recomendada</h4>
                                            <p className="text-slate-500 max-w-xs mx-auto mt-2">
                                                Adicione uma camada extra de segurança para impedir acessos não autorizados.
                                            </p>
                                        </div>
                                        <Button onClick={startSetup} size="lg" className="rounded-xl w-full max-w-xs bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20">
                                            Configurar Agora
                                        </Button>
                                    </div>
                                )}

                                {step === "SETUP" && (
                                    <div className="space-y-6 animate-in slide-in-from-right duration-300">
                                        <div className="text-center">
                                            <h4 className="font-bold text-slate-800">Escaneie o QR Code</h4>
                                            <p className="text-xs text-slate-500">Use o Google Authenticator ou Authy</p>
                                        </div>

                                        <div className="flex justify-center my-4">
                                            <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-sm">
                                                <img src={qrCode} className="w-40 h-40 rounded" />
                                            </div>
                                        </div>

                                        <div className="space-y-3 max-w-[240px] mx-auto">
                                            <Input
                                                value={token}
                                                onChange={e => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                                placeholder="000 000"
                                                className="text-center text-xl font-mono tracking-widest h-12"
                                                maxLength={6}
                                            />
                                            <Button onClick={handleEnable} disabled={loading || token.length !== 6} className="w-full bg-emerald-600 hover:bg-emerald-700">
                                                {loading ? "Verificando..." : "Verificar e Ativar"}
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => setStep("IDLE")} className="w-full text-slate-400">
                                                Cancelar
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {isEnabled && (
                                    <div className="text-center space-y-6">
                                        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mb-2">
                                            <CheckCircle className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800 text-lg">Sua conta está segura</h4>
                                            <p className="text-slate-500 max-w-xs mx-auto mt-2">
                                                O 2FA está ativo. Você precisará do código para fazer login em novos dispositivos.
                                            </p>
                                        </div>
                                        <Button variant="outline" onClick={handleDisable} className="text-red-600 border-red-200 hover:bg-red-50">
                                            Desativar Proteção
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Sidebar / Additional Settings */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <Key className="w-5 h-5 text-slate-500" />
                        Credenciais
                    </h2>

                    <Card className="border-0 shadow-sm ring-1 ring-slate-200">
                        <CardContent className="p-0">
                            {/* Password Change Button */}
                            <Dialog open={isPasswordOpen} onOpenChange={setIsPasswordOpen}>
                                <DialogTrigger asChild>
                                    <button className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100 text-left group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-slate-100 rounded-lg text-slate-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                                <Lock className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-slate-700">Senha de Login</p>
                                                <p className="text-xs text-slate-400 capitalize">{formatTimeAgo(lastPasswordChange)}</p>
                                            </div>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                                    </button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Alterar Senha</DialogTitle>
                                        <DialogDescription>
                                            Crie uma senha forte com no mínimo 6 caracteres.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={onSubmitPassword} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Senha Atual</Label>
                                            <Input type="password" name="currentPassword" required placeholder="••••••" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Nova Senha</Label>
                                            <Input type="password" name="newPassword" required placeholder="••••••" minLength={6} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Confirmar Nova Senha</Label>
                                            <Input type="password" name="confirmPassword" required placeholder="••••••" minLength={6} />
                                        </div>
                                        <DialogFooter>
                                            <Button type="submit" disabled={dialogLoading}>
                                                {dialogLoading ? <Loader2 className="animate-spin w-4 h-4" /> : "Atualizar Senha"}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>

                            {/* PIN Change Button */}
                            <Dialog open={isPinOpen} onOpenChange={setIsPinOpen}>
                                <DialogTrigger asChild>
                                    <button className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-slate-100 rounded-lg text-slate-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                                <FileKey className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-slate-700">PIN de Transação</p>
                                                <p className="text-xs text-slate-400 capitalize">{formatTimeAgo(lastPinChange)}</p>
                                            </div>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                                    </button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Definir PIN de Transação</DialogTitle>
                                        <DialogDescription>
                                            Este PIN de 4 dígitos será solicitado em transferências.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={onSubmitPin} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Senha da Conta (para segurança)</Label>
                                            <Input type="password" name="password" required placeholder="••••••" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Novo PIN (4 Números)</Label>
                                            <Input name="newPin" required placeholder="0000" maxLength={4} className="text-center font-mono text-lg tracking-widest" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Confirmar Novo PIN</Label>
                                            <Input name="confirmPin" required placeholder="0000" maxLength={4} className="text-center font-mono text-lg tracking-widest" />
                                        </div>
                                        <DialogFooter>
                                            <Button type="submit" disabled={dialogLoading}>
                                                {dialogLoading ? <Loader2 className="animate-spin w-4 h-4" /> : "Salvar PIN"}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900 text-white border-0">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <History className="w-4 h-4 text-indigo-400" />
                                Histórico Recente
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {recentLogs.length === 0 ? (
                                <p className="text-sm text-slate-500">Nenhuma atividade recente.</p>
                            ) : (
                                recentLogs.map((log, index) => (
                                    <div key={index} className="flex justify-between items-center text-sm border-b border-white/10 pb-2 last:border-0">
                                        <span>{getActionLabel(log.action)}</span>
                                        <span className="text-xs text-slate-400">{formatDate(log.createdAt)}</span>
                                    </div>
                                ))
                            )}

                            <div className="pt-2">
                                <Button variant="link" className="text-indigo-300 p-0 h-auto text-xs hover:text-white">
                                    Ver logs de auditoria &rarr;
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
