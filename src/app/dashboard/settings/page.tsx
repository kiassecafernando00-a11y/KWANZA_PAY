"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Shield, Bell, FileCheck, LogOut, Loader2, Camera, Lock, Smartphone, UploadCloud, CheckCircle } from "lucide-react";
import { uploadKYCDocument } from "@/app/actions/kyc";

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState("profile");
    const [loading, setLoading] = useState(false);
    const [kycFile, setKycFile] = useState<File | null>(null);
    const [kycType, setKycType] = useState("Bilhete de Identidade (Angola)");

    // Mock User Data (Replace with real server data later)
    const [user, setUser] = useState({
        name: "João Manuel",
        email: "joao.manuel@email.com",
        phone: "+244 923 123 456",
        kycStatus: "PENDING" // VERIFIED, PENDING, REJECTED
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            alert("Definições salvas com sucesso!");
        }, 1500);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setKycFile(e.target.files[0]);
        }
    };

    const handleKYCSubmit = async () => {
        if (!kycFile) {
            alert("Por favor, selecione um documento.");
            return;
        }
        setLoading(true);

        const formData = new FormData();
        formData.append("type", kycType);
        formData.append("file", kycFile);

        const res = await uploadKYCDocument(formData);
        setLoading(false);

        if (res.success) {
            alert("Documento enviado com sucesso! Aguarde a verificação.");
            setKycFile(null);
            // Optionally update local user status
        } else {
            alert(res.error || "Erro ao enviar documento.");
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Definições da Conta</h1>
                <p className="text-slate-500">Gerencie seu perfil, segurança e preferências.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-3 space-y-2">
                    <button
                        onClick={() => setActiveTab("profile")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === "profile" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-slate-600 hover:bg-slate-100"}`}
                    >
                        <User className="h-5 w-5" /> Perfil
                    </button>
                    <button
                        onClick={() => setActiveTab("security")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === "security" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-slate-600 hover:bg-slate-100"}`}
                    >
                        <Shield className="h-5 w-5" /> Segurança
                    </button>
                    <button
                        onClick={() => setActiveTab("preferences")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === "preferences" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-slate-600 hover:bg-slate-100"}`}
                    >
                        <Bell className="h-5 w-5" /> Preferências
                    </button>
                    <button
                        onClick={() => setActiveTab("kyc")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === "kyc" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-slate-600 hover:bg-slate-100"}`}
                    >
                        <FileCheck className="h-5 w-5" /> Verificação (KYC)
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="lg:col-span-9">
                    <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm min-h-[500px]">

                        {/* PROFILE TAB */}
                        {activeTab === "profile" && (
                            <form onSubmit={handleSave} className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="flex items-center gap-6">
                                    <div className="relative group cursor-pointer">
                                        <div className="h-24 w-24 rounded-full bg-slate-100 border-4 border-white shadow-md flex items-center justify-center overflow-hidden">
                                            <span className="text-2xl font-bold text-indigo-600">JM</span>
                                        </div>
                                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                                            <Camera className="h-8 w-8 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">Foto de Perfil</h3>
                                        <p className="text-sm text-slate-500">Clique para alterar sua foto.</p>
                                    </div>
                                </div>

                                <div className="grid gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-slate-700">Nome Completo</Label>
                                        <Input
                                            value={user.name}
                                            onChange={e => setUser({ ...user, name: e.target.value })}
                                            className="bg-slate-50 border-slate-200 text-slate-900 h-12 rounded-xl focus:bg-white"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-slate-700">Email</Label>
                                            <Input
                                                value={user.email}
                                                disabled
                                                className="bg-slate-100 border-slate-200 text-slate-500 h-12 rounded-xl cursor-not-allowed"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-slate-700">Telefone</Label>
                                            <Input
                                                value={user.phone}
                                                onChange={e => setUser({ ...user, phone: e.target.value })}
                                                className="bg-slate-50 border-slate-200 text-slate-900 h-12 rounded-xl focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 px-8 rounded-xl shadow-lg shadow-indigo-500/20">
                                        {loading ? <Loader2 className="animate-spin mr-2" /> : "Salvar Alterações"}
                                    </Button>
                                </div>
                            </form>
                        )}

                        {/* SECURITY TAB */}
                        {activeTab === "security" && (
                            <form onSubmit={handleSave} className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <Lock className="h-5 w-5 text-indigo-600" /> Senha de Acesso
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label className="text-slate-700">Senha Atual</Label>
                                            <Input type="password" placeholder="••••••••" className="bg-slate-50 border-slate-200 text-slate-900 h-12 rounded-xl focus:bg-white" />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-slate-700">Nova Senha</Label>
                                                <Input type="password" placeholder="••••••••" className="bg-slate-50 border-slate-200 text-slate-900 h-12 rounded-xl focus:bg-white" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-slate-700">Confirmar Nova Senha</Label>
                                                <Input type="password" placeholder="••••••••" className="bg-slate-50 border-slate-200 text-slate-900 h-12 rounded-xl focus:bg-white" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-200 pt-8">
                                    <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <Smartphone className="h-5 w-5 text-indigo-600" /> PIN de Transação
                                    </h3>
                                    <p className="text-sm text-slate-500 mb-4">Usado para confirmar transferências e pagamentos.</p>
                                    <div className="flex gap-4">
                                        <Input type="password" placeholder="PIN Atual (4 dígitos)" className="max-w-[200px] bg-slate-50 border-slate-200 text-slate-900 h-12 rounded-xl text-center tracking-widest text-lg focus:bg-white" maxLength={4} />
                                        <Button type="button" variant="outline" className="h-12 border-slate-200 text-slate-700 hover:bg-slate-50">Redefinir PIN</Button>
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 px-8 rounded-xl shadow-lg shadow-indigo-500/20">
                                        {loading ? <Loader2 className="animate-spin mr-2" /> : "Atualizar Segurança"}
                                    </Button>
                                </div>
                            </form>
                        )}

                        {/* PREFERENCES TAB */}
                        {activeTab === "preferences" && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                                <h3 className="text-xl font-bold text-slate-900 mb-6">Notificações</h3>

                                <div className="space-y-4">
                                    {["Receber alertas por Email", "Notificações Push no App", "Sons de Transação", "Novidades e Promoções"].map((item, i) => (
                                        <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                                            <span className="text-slate-700 font-medium">{item}</span>
                                            <div className="relative inline-block w-12 h-6 rounded-full bg-indigo-600 cursor-pointer">
                                                <div className="absolute left-6 top-1 w-4 h-4 rounded-full bg-white shadow-sm"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 px-8 rounded-xl shadow-lg shadow-indigo-500/20">
                                        Salvar Preferências
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* KYC TAB */}
                        {activeTab === "kyc" && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900">Verificação de Identidade (KYC)</h2>
                                    <p className="text-slate-500">Para cumprir com as normas do BNA, precisamos validar a sua identidade.</p>
                                </div>

                                <div className="border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm bg-white">
                                    <div className="space-y-2">
                                        <Label className="text-base font-semibold text-slate-900">Tipo de Documento</Label>
                                        <div className="relative">
                                            <select
                                                value={kycType}
                                                onChange={(e) => setKycType(e.target.value)}
                                                className="w-full h-12 pl-4 pr-10 bg-slate-50 border border-slate-200 rounded-xl appearance-none text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all cursor-pointer"
                                            >
                                                <option value="Bilhete de Identidade (Angola)">Bilhete de Identidade (Angola)</option>
                                                <option value="Passaporte">Passaporte</option>
                                                <option value="Carta de Condução">Carta de Condução</option>
                                                <option value="Cartão de Residente">Cartão de Residente</option>
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-base font-semibold text-slate-900">Carregar Imagem (Frente e Verso)</Label>
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer group relative overflow-hidden
                                                ${kycFile ? 'border-emerald-200 bg-emerald-50/50' : 'border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50'}
                                            `}
                                        >
                                            <div className={`w-12 h-12 rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform
                                                ${kycFile ? 'bg-white text-emerald-600' : 'bg-white text-indigo-600'}`
                                            }>
                                                {kycFile ? <CheckCircle className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
                                            </div>

                                            {kycFile ? (
                                                <div className="animate-in fade-in zoom-in duration-300">
                                                    <p className="text-emerald-900 font-bold mb-1">{kycFile.name}</p>
                                                    <p className="text-emerald-600/80 text-sm">Pronto para enviar</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="text-indigo-900 font-medium mb-1">Clique para carregar ou arraste o ficheiro</p>
                                                    <p className="text-indigo-600/60 text-sm">PDF, PNG ou JPG até 5MB</p>
                                                </>
                                            )}

                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={handleFileChange}
                                                className="hidden"
                                                accept="image/*,application/pdf"
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        onClick={handleKYCSubmit}
                                        disabled={loading || !kycFile}
                                        className="w-full h-12 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100"
                                    >
                                        {loading ? <Loader2 className="animate-spin mr-2" /> : "Enviar Documento"}
                                    </Button>
                                </div>

                                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-start">
                                    <div className="bg-blue-100 p-2 rounded-lg shrink-0">
                                        <Shield className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-blue-900">Por que precisamos disso?</h4>
                                        <p className="text-sm text-blue-700/80 leading-relaxed">
                                            A KwanzaPay segue rigorosamente as diretrizes de combate à lavagem de dinheiro (AML) e financiamento do terrorismo em Angola. Seus dados são encriptados e seguros.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}
