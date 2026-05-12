'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { createCharge, getCharge } from '@/app/actions/appypay';
import { toast } from 'sonner';

export default function AppyPayTesterPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [transactionId, setTransactionId] = useState('');
    const [paymentMethodId, setPaymentMethodId] = useState('REF_53c70da3-1c88-4391-8b60-ab4757fbb044'); // Default from example

    const handleCreateCharge = async () => {
        setLoading(true);
        setResult(null);
        try {
            // Create a random transaction ID
            const merchantTxId = `TEST-${Math.floor(Math.random() * 1000000)}`;

            const response = await createCharge({
                amount: 1000,
                currency: 'AOA',
                merchantTransactionId: merchantTxId,
                description: 'Teste de Integração KwanzaPay',
                paymentMethod: paymentMethodId,
            });

            if (response.success) {
                toast.success('Cobrança criada com sucesso!');
                setResult(response.data);
                if (response.data && 'merchantTransactionId' in response.data) {
                    setTransactionId(response.data.merchantTransactionId);
                } else {
                    setTransactionId(merchantTxId);
                }
            } else {
                toast.error('Erro ao criar cobrança: ' + response.error);
                setResult({ error: response.error });
            }
        } catch (e: any) {
            toast.error('Erro inesperado: ' + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleGetCharge = async () => {
        if (!transactionId) return;
        setLoading(true);
        setResult(null);
        try {
            const response = await getCharge(transactionId);
            if (response.success) {
                toast.success('Dados obtidos com sucesso!');
                setResult(response.data);
            } else {
                toast.error('Erro ao obter dados: ' + response.error);
                setResult({ error: response.error });
            }
        } catch (e: any) {
            toast.error('Erro inesperado: ' + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 space-y-6">
            <h1 className="text-2xl font-bold">AppyPay Integration Tester</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Teste de Cobrança</CardTitle>
                        <CardDescription>Cria uma cobrança de 1000 AOA para teste.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Método de Pagamento (ID)</label>
                            <Input
                                value={paymentMethodId}
                                onChange={(e) => setPaymentMethodId(e.target.value)}
                                placeholder="Ex: REF_..."
                            />
                            <p className="text-xs text-slate-500">Obtenha este ID no portal do AppyPay.</p>
                        </div>

                        <div className="bg-yellow-50 p-4 rounded text-sm text-yellow-800 border-l-4 border-yellow-500">
                            <strong>Nota:</strong> Se falhar com "Invalid Payment Method", verifique se o ID acima corresponde à sua conta.
                        </div>
                        <Button onClick={handleCreateCharge} disabled={loading}>
                            {loading ? 'Processando...' : 'Criar Cobrança Teste'}
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Verificar Estado</CardTitle>
                        <CardDescription>Consulta o estado de uma transação pelo ID.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex space-x-2">
                            <Input
                                placeholder="Merchant Transaction ID"
                                value={transactionId}
                                onChange={(e) => setTransactionId(e.target.value)}
                            />
                            <Button onClick={handleGetCharge} disabled={loading || !transactionId} variant="outline">
                                Consultar
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {result && (
                <Card>
                    <CardHeader>
                        <CardTitle>Resultado da API</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-auto max-h-[400px] text-sm font-mono">
                            {JSON.stringify(result, null, 2)}
                        </pre>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
