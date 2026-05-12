"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save, AlertTriangle, Globe, Phone, MapPin, Facebook, Instagram, Linkedin } from "lucide-react";
import { updateSystemConfig } from "@/app/actions/admin-settings";

interface SettingsFormProps {
    initialConfig: any;
}

export function SettingsForm({ initialConfig }: SettingsFormProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        platformName: initialConfig?.platformName || "KwanzaPay",
        supportEmail: initialConfig?.supportEmail || "",
        depositFee: initialConfig?.depositFee || 0,
        withdrawalFee: initialConfig?.withdrawalFee || 0,
        transferFee: initialConfig?.transferFee || 0,
        minWithdrawal: initialConfig?.minWithdrawal || 0,
        maxDailyTransfer: initialConfig?.maxDailyTransfer || 0,
        maintenanceMode: initialConfig?.maintenanceMode || false,
        allowNewRegistrations: initialConfig?.allowNewRegistrations ?? true,
        footerPhone: initialConfig?.footerPhone || "",
        footerAddress: initialConfig?.footerAddress || "",
        facebookUrl: initialConfig?.facebookUrl || "",
        instagramUrl: initialConfig?.instagramUrl || "",
        linkedinUrl: initialConfig?.linkedinUrl || "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "number" ? Number(value) : value
        }));
    };

    const handleSwitch = (name: string, checked: boolean) => {
        setFormData(prev => ({
            ...prev,
            [name]: checked
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const result = await updateSystemConfig(formData);
        setLoading(false);

        if (result.success) {
            alert("Definições salvas com sucesso!");
        } else {
            alert("Erro: " + result.message);
        }
    };

    // Common Input Styles for High Visibility
    const inputStyle = "bg-white border-slate-300 text-slate-900 font-medium shadow-sm focus:border-indigo-500 focus:ring-indigo-500 h-11 text-base placeholder:text-slate-400";
    const numberInputStyle = "text-right pr-8 h-10 bg-white border-slate-300 text-slate-900 font-bold text-lg focus:ring-emerald-500 focus:border-emerald-500";
    const limitInputStyle = "pl-10 h-12 text-xl font-bold font-mono text-slate-900 bg-white border-slate-300 focus:ring-blue-500 focus:border-blue-500";

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-6xl mx-auto pb-20">

            {/* Sticky Action Bar */}
            <div className="flex items-center justify-between sticky top-4 z-50 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-slate-200/60 mb-8 ring-1 ring-black/5">
                <div>
                    <h2 className="text-sm font-bold text-slate-900">Modo de Edição</h2>
                    <p className="text-xs text-slate-500 font-medium">As alterações impactam o sistema imediatamente.</p>
                </div>
                <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg transition-all rounded-xl px-6 font-semibold">
                    {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Salvar Definições
                </Button>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {/* Identity - Col Span 2 */}
                <Card className="md:col-span-2 border-0 shadow-sm bg-white ring-1 ring-slate-200 overflow-hidden group hover:shadow-md transition-all duration-300">
                    <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                    <CardHeader>
                        <CardTitle className="flex items-center text-slate-900 font-bold">
                            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg mr-3">
                                <Save className="w-5 h-5" />
                            </div>
                            Identidade da Plataforma
                        </CardTitle>
                        <CardDescription className="text-slate-600">Informações públicas visíveis para todos os usuários.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-semibold">Nome da Plataforma</Label>
                                <Input
                                    name="platformName"
                                    value={formData.platformName}
                                    onChange={handleChange}
                                    className={inputStyle}
                                    placeholder="Ex: KwanzaPay"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-semibold">Email de Suporte</Label>
                                <Input
                                    name="supportEmail"
                                    value={formData.supportEmail}
                                    onChange={handleChange}
                                    className={inputStyle}
                                    placeholder="suporte@exemplo.com"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* System Control - Highly Visible */}
                <Card className="border border-amber-200 shadow-sm bg-amber-50 relative overflow-hidden group hover:shadow-md transition-all duration-300">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <AlertTriangle className="w-32 h-32 text-amber-600 transform rotate-12" />
                    </div>
                    <CardHeader className="relative z-10 pb-2">
                        <CardTitle className="flex items-center text-amber-950 font-bold">
                            <div className="p-2 bg-white text-amber-700 rounded-lg mr-3 shadow-sm border border-amber-100">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            Controle de Sistema
                        </CardTitle>
                        <CardDescription className="text-amber-800/80 font-medium">Ações críticas de infraestrutura.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 relative z-10 pt-4">
                        <div className="flex items-center justify-between p-4 bg-white/90 rounded-xl border border-amber-200 shadow-sm hover:border-amber-300 transition-colors">
                            <div className="space-y-1">
                                <Label className="text-base font-bold text-slate-800">Modo Manutenção</Label>
                                <p className="text-sm text-slate-500 font-medium">Bloqueia acesso geral.</p>
                            </div>
                            <Switch
                                checked={formData.maintenanceMode}
                                onCheckedChange={(c) => handleSwitch("maintenanceMode", c)}
                                className="data-[state=checked]:bg-amber-600 ring-offset-white"
                            />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-white/90 rounded-xl border border-emerald-200 shadow-sm hover:border-emerald-300 transition-colors">
                            <div className="space-y-1">
                                <Label className="text-base font-bold text-slate-800">Novos Cadastros</Label>
                                <p className="text-sm text-slate-500 font-medium">Permite criar contas.</p>
                            </div>
                            <Switch
                                checked={formData.allowNewRegistrations}
                                onCheckedChange={(c) => handleSwitch("allowNewRegistrations", c)}
                                className="data-[state=checked]:bg-emerald-600 ring-offset-white"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Fees */}
                <Card className="md:col-span-3 lg:col-span-1 border-0 shadow-sm bg-white ring-1 ring-slate-200 hover:shadow-md transition-all duration-300">
                    <div className="h-1 bg-emerald-500 w-full"></div>
                    <CardHeader>
                        <CardTitle className="flex items-center text-slate-900 font-bold">
                            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg mr-3">
                                <span className="font-bold text-lg leading-none">%</span>
                            </div>
                            Taxas de Serviço
                        </CardTitle>
                        <CardDescription className="text-slate-600">Percentual cobrado por operação.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-5">
                            <div className="flex items-center justify-between">
                                <Label className="text-slate-700 font-semibold">Taxa de Saque</Label>
                                <div className="relative w-28">
                                    <Input
                                        type="number" step="0.01" name="withdrawalFee"
                                        value={formData.withdrawalFee} onChange={handleChange}
                                        className={numberInputStyle}
                                    />
                                    <span className="absolute right-3 top-2.5 text-sm text-slate-500 font-bold">%</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="text-slate-700 font-semibold">Taxa de Transferência</Label>
                                <div className="relative w-28">
                                    <Input
                                        type="number" step="0.01" name="transferFee"
                                        value={formData.transferFee} onChange={handleChange}
                                        className={numberInputStyle}
                                    />
                                    <span className="absolute right-3 top-2.5 text-sm text-slate-500 font-bold">%</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="text-slate-700 font-semibold">Taxa de Depósito</Label>
                                <div className="relative w-28">
                                    <Input
                                        type="number" step="0.01" name="depositFee"
                                        value={formData.depositFee} onChange={handleChange}
                                        className={numberInputStyle}
                                    />
                                    <span className="absolute right-3 top-2.5 text-sm text-slate-500 font-bold">%</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Limits */}
                <Card className="md:col-span-3 lg:col-span-2 border-0 shadow-sm bg-white ring-1 ring-slate-200 hover:shadow-md transition-all duration-300">
                    <div className="h-1 bg-blue-500 w-full"></div>
                    <CardHeader>
                        <CardTitle className="flex items-center text-slate-900 font-bold">
                            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg mr-3">
                                <span className="font-bold text-lg leading-none">AO</span>
                            </div>
                            Limites Operacionais
                        </CardTitle>
                        <CardDescription className="text-slate-600">Controle de fluxo financeiro (Valores em Kz).</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-slate-700 font-semibold text-lg">Saque Mínimo Permitido</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-3 text-slate-500 text-base font-bold">Kz</span>
                                    <Input
                                        type="number" name="minWithdrawal"
                                        value={formData.minWithdrawal} onChange={handleChange}
                                        className={limitInputStyle}
                                    />
                                </div>
                                <p className="text-xs text-slate-500 flex items-center bg-slate-100 p-2 rounded font-medium">
                                    <Loader2 className="w-3 h-3 mr-1 animate-spin text-blue-600" /> Atualizado em tempo real no app.
                                </p>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-slate-700 font-semibold text-lg">Limite Diário de Transferência</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-3 text-slate-500 text-base font-bold">Kz</span>
                                    <Input
                                        type="number" name="maxDailyTransfer"
                                        value={formData.maxDailyTransfer} onChange={handleChange}
                                        className={limitInputStyle}
                                    />
                                </div>
                                <p className="text-xs text-slate-500 bg-slate-100 p-2 rounded font-medium">
                                    Aplica-se a todos os usuários padrão.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Footer & Socials */}
                <Card className="md:col-span-3 lg:col-span-3 border-0 shadow-sm bg-white ring-1 ring-slate-200 hover:shadow-md transition-all duration-300">
                    <div className="h-1 bg-slate-500 w-full"></div>
                    <CardHeader>
                        <CardTitle className="flex items-center text-slate-900 font-bold">
                            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg mr-3">
                                <Globe className="w-5 h-5" />
                            </div>
                            Rodapé e Redes Sociais
                        </CardTitle>
                        <CardDescription className="text-slate-600">Informações de contato e links sociais exibidos no site.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <Label className="text-base font-bold text-slate-800">Contatos</Label>
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <Label className="text-slate-600 font-medium text-xs">Telefone do Rodapé</Label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                            <Input
                                                name="footerPhone"
                                                value={formData.footerPhone}
                                                onChange={handleChange}
                                                className={`pl-10 ${inputStyle}`}
                                                placeholder="+244 923 000 000"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-slate-600 font-medium text-xs">Endereço Físico</Label>
                                        <div className="relative">
                                            <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                            <Input
                                                name="footerAddress"
                                                value={formData.footerAddress}
                                                onChange={handleChange}
                                                className={`pl-10 ${inputStyle}`}
                                                placeholder="Luanda, Angola"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <Label className="text-base font-bold text-slate-800">Redes Sociais</Label>
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <Label className="text-slate-600 font-medium text-xs">Facebook URL</Label>
                                        <div className="relative">
                                            <Facebook className="absolute left-3 top-2.5 w-4 h-4 text-blue-600" />
                                            <Input
                                                name="facebookUrl"
                                                value={formData.facebookUrl}
                                                onChange={handleChange}
                                                className={`pl-10 ${inputStyle}`}
                                                placeholder="https://facebook.com/..."
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-slate-600 font-medium text-xs">Instagram URL</Label>
                                        <div className="relative">
                                            <Instagram className="absolute left-3 top-2.5 w-4 h-4 text-pink-600" />
                                            <Input
                                                name="instagramUrl"
                                                value={formData.instagramUrl}
                                                onChange={handleChange}
                                                className={`pl-10 ${inputStyle}`}
                                                placeholder="https://instagram.com/..."
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-slate-600 font-medium text-xs">LinkedIn URL</Label>
                                        <div className="relative">
                                            <Linkedin className="absolute left-3 top-2.5 w-4 h-4 text-blue-700" />
                                            <Input
                                                name="linkedinUrl"
                                                value={formData.linkedinUrl}
                                                onChange={handleChange}
                                                className={`pl-10 ${inputStyle}`}
                                                placeholder="https://linkedin.com/..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </form>
    );
}
