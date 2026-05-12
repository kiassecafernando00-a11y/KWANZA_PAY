"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generate2FASecret, enable2FA, disable2FA, get2FAStatus } from "@/app/actions/security";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import QRCode from "qrcode";
import { ShieldCheck, ShieldAlert, Lock } from "lucide-react";

export default function SecurityPage() {
    const [enabled, setEnabled] = useState(false);
    const [step, setStep] = useState<"IDLE" | "SETUP" | "VERIFY">("IDLE");
    const [secret, setSecret] = useState("");
    const [qrUrl, setQrUrl] = useState("");
    const [token, setToken] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        get2FAStatus().then(res => {
            setEnabled(res.enabled);
            setLoading(false);
        });
    }, []);

    async function startSetup() {
        const res = await generate2FASecret();
        if (res.success && res.secret) {
            setSecret(res.secret);
            const otpauth = `otpauth://totp/KwanzaPay:${res.email}?secret=${res.secret}&issuer=KwanzaPay`;
            const url = await QRCode.toDataURL(otpauth);
            setQrUrl(url);
            setStep("SETUP");
        }
    }

    async function confirmSetup() {
        const res = await enable2FA(token, secret);
        if (res.success) {
            setEnabled(true);
            setStep("IDLE");
            alert("Autenticação de Dois Fatores Ativada!");
        } else {
            alert(res.error || "Erro ao verificar código");
        }
    }

    async function handleDisable() {
        if (!confirm("Tem a certeza? Sua conta ficará menos segura.")) return;
        await disable2FA();
        setEnabled(false);
    }

    if (loading) return <div>Carregando...</div>;

    return (
        <div className="space-y-6 max-w-2xl">
            <h1 className="text-3xl font-bold">Segurança da Conta</h1>

            <Card className={enabled ? "border-green-200 bg-green-50" : "border-slate-200"}>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        {enabled ? <ShieldCheck className="text-green-600 h-6 w-6" /> : <ShieldAlert className="text-slate-400 h-6 w-6" />}
                        <CardTitle>Autenticação de Dois Fatores (2FA)</CardTitle>
                    </div>
                    <CardDescription>
                        Adicione uma camada extra de segurança à sua conta exigindo um código do seu telemóvel ao entrar.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {enabled ? (
                        <div className="flex items-center justify-between">
                            <p className="text-green-700 font-medium">A sua conta está protegida.</p>
                            <Button variant="destructive" onClick={handleDisable}>Desativar 2FA</Button>
                        </div>
                    ) : (
                        step === "IDLE" && (
                            <Button onClick={startSetup} className="bg-slate-900 text-white">Ativar 2FA</Button>
                        )
                    )}

                    {step === "SETUP" && (
                        <div className="mt-4 space-y-4 border-t pt-4">
                            <div className="flex flex-col md:flex-row gap-6">
                                <div className="bg-white p-2 rounded border inline-block">
                                    {qrUrl && <img src={qrUrl} alt="QR Code" className="w-40 h-40" />}
                                </div>
                                <div className="space-y-4 flex-1">
                                    <p className="text-sm text-slate-600">
                                        1. Instale o Google Authenticator ou Authy.<br />
                                        2. Escaneie o código QR.<br />
                                        3. Insira o código de 6 dígitos abaixo.
                                    </p>
                                    <div className="space-y-2">
                                        <Label>Código de Verificação</Label>
                                        <Input
                                            value={token}
                                            onChange={(e) => setToken(e.target.value)}
                                            placeholder="Ex: 123456"
                                            maxLength={6}
                                        />
                                        <div className="flex gap-2">
                                            <Button onClick={confirmSetup}>Confirmar e Ativar</Button>
                                            <Button variant="ghost" onClick={() => setStep("IDLE")}>Cancelar</Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Lock className="text-slate-400 h-5 w-5" />
                        <CardTitle>Palavra-passe</CardTitle>
                    </div>
                    <CardDescription>
                        Alterar a sua palavra-passe de acesso.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant="outline">Alterar Palavra-passe</Button>
                </CardContent>
            </Card>
        </div>
    );
}
