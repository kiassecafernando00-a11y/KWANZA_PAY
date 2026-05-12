"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { uploadKYCDocument } from "@/app/actions/kyc";

export default function KYCPage() {
    const [isPending, setIsPending] = useState(false);
    const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null);

    async function handleSubmit(formData: FormData) {
        setIsPending(true);
        setMessage(null);

        // Validate file size manually if needed (e.g. max 5MB)

        const result = await uploadKYCDocument(formData);

        if (result.success) {
            setMessage({ success: true, text: "Documento enviado com sucesso! Aguarde a verificação." });
        } else {
            setMessage({ success: false, text: result.error || "Erro ao enviar." });
        }
        setIsPending(false);
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Verificação de Identidade (KYC)</h2>
                <p className="text-muted-foreground">
                    Para cumprir com as normas do BNA, precisamos validar a sua identidade.
                </p>
            </div>

            <div className="bg-card border rounded-xl p-6 shadow-sm">
                <form action={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="type">Tipo de Documento</Label>
                        <select
                            name="type"
                            id="type"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            required
                        >
                            <option value="BI">Bilhete de Identidade (Angola)</option>
                            <option value="PASSPORT">Passaporte</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="file">Carregar Imagem (Frente e Verso)</Label>
                        <Input id="file" name="file" type="file" accept="image/*,.pdf" required />
                        <p className="text-xs text-muted-foreground">PDF, PNG ou JPG até 5MB.</p>
                    </div>

                    {message && (
                        <div className={`p-3 rounded-md text-sm ${message.success ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                            {message.text}
                        </div>
                    )}

                    <Button type="submit" disabled={isPending}>
                        {isPending ? "A enviar..." : "Enviar Documento"}
                    </Button>
                </form>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
                <h4 className="font-semibold mb-1">Por que precisamos disso?</h4>
                <p>A KwanzaPay segue rigorosamente as diretrizes de combate à lavagem de dinheiro (AML) e financiamento do terrorismo em Angola. Seus dados são encriptados e seguros.</p>
            </div>
        </div>
    );
}
