"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Mail, Phone, Bell, Moon, Sun, Monitor, Loader2, Save, Camera, Upload, Check } from "lucide-react";
import { updateProfile, updatePreferences } from "@/app/actions/settings";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

interface SettingsViewProps {
    user: {
        name: string | null;
        email: string | null;
        phoneNumber: string;
        avatarUrl: string | null;
        settings: any;
        createdAt: Date;
        role: string;
    };
}

export function SettingsView({ user }: SettingsViewProps) {
    const [loading, setLoading] = useState(false);
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    // Avatar State
    const [avatarPreview, setAvatarPreview] = useState(user.avatarUrl || "");
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Preferences State
    const initialSettings = (user.settings as any) || {};
    const [notifications, setNotifications] = useState({
        email: initialSettings?.notifications?.email ?? true,
        push: initialSettings?.notifications?.push ?? true,
        marketing: initialSettings?.notifications?.marketing ?? false,
    });

    // Avoid hydration mismatch for theme
    useEffect(() => {
        setMounted(true);
    }, []);

    const handleProfileUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        // Append avatar if changed (this logic handled by hidden input 'avatarUrl')

        const res = await updateProfile(null, formData);
        setLoading(false);

        if (res?.error) {
            alert(res.error);
        } else {
            alert("Perfil atualizado com sucesso!");
        }
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB Limit
                alert("A imagem deve ter no máximo 2MB.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const toggleNotification = async (key: "email" | "push" | "marketing") => {
        const newState = { ...notifications, [key]: !notifications[key] };
        setNotifications(newState);

        await updatePreferences({
            notifications: newState,
            theme: theme as "light" | "dark" | "system"
        });
    };

    return (
        <div className="container mx-auto max-w-6xl py-10 space-y-8 animate-in fade-in duration-500">
            {/* Header with Cover */}
            <div className="relative h-48 rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-700 shadow-xl">
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute bottom-6 left-8 text-white z-10">
                    <h1 className="text-3xl font-black tracking-tight">Definições da Conta</h1>
                    <p className="opacity-90">Gerencie sua identidade e experiência no KwanzaPay.</p>
                </div>
            </div>

            <Tabs defaultValue="profile" className="space-y-8 -mt-12 relative z-20 px-4">
                <TabsList className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-white/20 h-auto inline-flex">
                    <TabsTrigger value="profile" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all font-medium">Meu Perfil</TabsTrigger>
                    <TabsTrigger value="preferences" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all font-medium">Preferências</TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-6">
                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* Avatar Card */}
                        <Card className="lg:col-span-4 h-fit border-0 shadow-lg overflow-hidden">
                            <CardContent className="pt-8 pb-8 flex flex-col items-center text-center bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
                                <div className="relative group">
                                    <Avatar className="w-40 h-40 border-4 border-white shadow-xl mb-4 cursor-pointer transition-transform group-hover:scale-105">
                                        <AvatarImage src={avatarPreview} className="object-cover" />
                                        <AvatarFallback className="text-5xl bg-indigo-100 text-indigo-600 font-bold">
                                            {user.name?.charAt(0) || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute bottom-4 right-2 p-2 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-colors"
                                    >
                                        <Camera className="w-5 h-5" />
                                    </button>
                                </div>

                                <h3 className="font-bold text-2xl text-slate-900 dark:text-white mt-2">{user.name || "Usuário"}</h3>
                                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full mt-2 inline-block">
                                    {user.role}
                                </p>

                                <div className="w-full mt-6 border-t pt-6 text-left space-y-3 px-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">Membro desde</span>
                                        <span className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">Status KYC</span>
                                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                                            <Check className="w-3 h-3" /> Verificado
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Form Card */}
                        <Card className="lg:col-span-8 border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5 text-indigo-500" />
                                    Dados Pessoais
                                </CardTitle>
                                <CardDescription>Atualize suas informações básicas.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleProfileUpdate} className="space-y-6">
                                    <input type="hidden" name="avatarUrl" value={avatarPreview} />
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="name" className="text-slate-700 dark:text-slate-300">Nome Completo</Label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                                <Input
                                                    id="name"
                                                    name="name"
                                                    defaultValue={user.name || ""}
                                                    className="pl-10 h-11 bg-slate-50 dark:bg-slate-900 border-slate-200 focus:ring-indigo-500 transition-all font-medium"
                                                    placeholder="Seu nome completo"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="email">Email</Label>
                                                <div className="relative">
                                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                                    <Input
                                                        id="email"
                                                        defaultValue={user.email || ""}
                                                        className="pl-10 h-11 bg-slate-100 text-slate-500 cursor-not-allowed border-transparent"
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="phone">Telefone</Label>
                                                <div className="relative">
                                                    <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                                    <Input
                                                        id="phone"
                                                        defaultValue={user.phoneNumber}
                                                        className="pl-10 h-11 bg-slate-100 text-slate-500 cursor-not-allowed border-transparent"
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end">
                                        <Button type="submit" disabled={loading} size="lg" className="bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 px-8 transition-all hover:scale-105">
                                            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                                            Salvar Alterações
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="preferences" className="grid lg:grid-cols-2 gap-8">
                    {/* Theme Selector */}
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                {theme === 'dark' ? <Moon className="w-5 h-5 text-indigo-500" /> : <Sun className="w-5 h-5 text-amber-500" />}
                                Aparência
                            </CardTitle>
                            <CardDescription>Escolha o tema da interface.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 gap-4">
                                <button
                                    onClick={() => setTheme("light")}
                                    className={cn(
                                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all hover:bg-slate-50",
                                        theme === "light" ? "border-indigo-500 bg-indigo-50/50 text-indigo-700" : "border-slate-100 text-slate-500"
                                    )}
                                >
                                    <Sun className="w-6 h-6" />
                                    <span className="font-medium text-sm">Claro</span>
                                </button>
                                <button
                                    onClick={() => setTheme("dark")}
                                    className={cn(
                                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all hover:bg-slate-900/5",
                                        theme === "dark" ? "border-indigo-500 bg-indigo-50/50 text-indigo-700" : "border-slate-100 text-slate-500"
                                    )}
                                >
                                    <Moon className="w-6 h-6" />
                                    <span className="font-medium text-sm">Escuro</span>
                                </button>
                                <button
                                    onClick={() => setTheme("system")}
                                    className={cn(
                                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all hover:bg-slate-50",
                                        theme === "system" ? "border-indigo-500 bg-indigo-50/50 text-indigo-700" : "border-slate-100 text-slate-500"
                                    )}
                                >
                                    <Monitor className="w-6 h-6" />
                                    <span className="font-medium text-sm">Sistema</span>
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Notifications */}
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="w-5 h-5 text-indigo-500" />
                                Notificações
                            </CardTitle>
                            <CardDescription>Controle os alertas que você recebe.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                <div className="space-y-0.5">
                                    <Label className="text-base cursor-pointer">Email</Label>
                                    <p className="text-xs text-slate-500">Resumos semanais e segurança.</p>
                                </div>
                                <Switch checked={notifications.email} onCheckedChange={() => toggleNotification("email")} />
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                <div className="space-y-0.5">
                                    <Label className="text-base cursor-pointer">Push (Celular)</Label>
                                    <p className="text-xs text-slate-500">Transações em tempo real.</p>
                                </div>
                                <Switch checked={notifications.push} onCheckedChange={() => toggleNotification("push")} />
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                <div className="space-y-0.5">
                                    <Label className="text-base cursor-pointer">Ofertas</Label>
                                    <p className="text-xs text-slate-500">Novidades e promoções.</p>
                                </div>
                                <Switch checked={notifications.marketing} onCheckedChange={() => toggleNotification("marketing")} />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
