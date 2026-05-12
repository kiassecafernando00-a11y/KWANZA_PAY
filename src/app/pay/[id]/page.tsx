import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { CheckCircle, Clock, Copy, CreditCard, ShieldCheck, Smartphone, AlertTriangle } from "lucide-react";
import Link from "next/link";

interface PaymentPageProps {
    params: {
        id: string;
    }
}

async function getTransaction(id: string) {
    return await prisma.transaction.findUnique({
        where: { id },
        include: {
            wallet: {
                include: {
                    user: {
                        select: { name: true, email: true }
                    }
                }
            }
        }
    });
}

export default async function PaymentPage({ params }: PaymentPageProps) {
    // Await params for Next.js 15+ compatibility if needed, though usually direct access works in 14
    const id = params.id;
    const transaction = await getTransaction(id);

    if (!transaction) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Card className="max-w-md w-full mx-4">
                    <CardHeader className="text-center">
                        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-2" />
                        <CardTitle>Pagamento não encontrado</CardTitle>
                        <CardDescription>O link pode ter expirado ou não existe.</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Link href="/" className={buttonVariants({ className: "w-full" })}>Ir para KwanzaPay</Link>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    if (transaction.status === "COMPLETED") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-emerald-50/50">
                <Card className="max-w-md w-full mx-4 border-emerald-100 shadow-lg">
                    <CardHeader className="text-center">
                        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="w-8 h-8 text-emerald-600" />
                        </div>
                        <CardTitle className="text-emerald-900">Pagamento Realizado!</CardTitle>
                        <CardDescription className="text-emerald-700">
                            Este pagamento já foi processado com sucesso.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center space-y-2">
                        <p className="text-2xl font-bold text-slate-900">
                            {Number(transaction.amount).toLocaleString('pt-AO')} Kz
                        </p>
                        <p className="text-sm text-slate-500">{transaction.description}</p>
                    </CardContent>
                    <CardFooter>
                        <Link href="/" className={buttonVariants({ className: "w-full bg-emerald-600 hover:bg-emerald-700 text-white" })}>Criar minha conta KwanzaPay</Link>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    const metadata = transaction.metadata as any;
    const entity = metadata?.entity || "N/A";
    const reference = transaction.reference || "N/A";
    const receiverName = transaction.wallet.user.name;

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 flex flex-col items-center">

            <div className="w-full max-w-md space-y-6">

                {/* Brand Header */}
                <div className="text-center space-y-2 mb-8">
                    <h1 className="text-2xl font-bold text-slate-900">KwanzaPay</h1>
                    <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        Pagamento Seguro
                    </div>
                </div>

                {/* Payment Card */}
                <Card className="border-0 shadow-xl overflow-hidden">
                    <div className="h-2 bg-indigo-600 w-full"></div>
                    <CardHeader className="pb-4 border-b border-slate-100">
                        <div className="flex justify-between items-start">
                            <div className="space-y-1">
                                <CardDescription>Pagando para</CardDescription>
                                <CardTitle className="text-lg">{receiverName}</CardTitle>
                            </div>
                            <div className="text-right">
                                <CardDescription>Valor Total</CardDescription>
                                <div className="text-2xl font-bold text-slate-900">
                                    {Number(transaction.amount).toLocaleString('pt-AO')} <span className="text-sm font-normal text-slate-500">Kz</span>
                                </div>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="pt-6 space-y-6">

                        <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <Clock className="w-4 h-4" />
                            <span>Aguardando pagamento...</span>
                        </div>

                        {/* Multicaixa Option (Primary) */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-orange-100 rounded-lg">
                                    <Smartphone className="w-6 h-6 text-orange-600" />
                                </div>
                                <h3 className="font-semibold text-slate-900">Multicaixa / Express</h3>
                            </div>

                            <div className="bg-slate-900 text-white p-6 rounded-xl space-y-4 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-5">
                                    <Smartphone className="w-32 h-32 transform -rotate-12" />
                                </div>

                                <div className="flex justify-between items-center border-b border-white/10 pb-4">
                                    <span className="text-slate-400 text-sm uppercase tracking-wider">Entidade</span>
                                    <span className="font-mono text-xl font-bold">{entity}</span>
                                </div>

                                <div className="space-y-1">
                                    <span className="text-slate-400 text-sm uppercase tracking-wider">Referência</span>
                                    <div className="flex items-center justify-between bg-white/10 p-3 rounded-lg">
                                        <span className="font-mono text-2xl font-bold tracking-widest text-emerald-400">
                                            {reference && reference.replace(/(\d{3})(?=\d)/g, '$1 ')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Card Option (Coming Soon / Disabled) */}
                        <div className="opacity-50 pointer-events-none grayscale">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-indigo-100 rounded-lg">
                                    <CreditCard className="w-6 h-6 text-indigo-600" />
                                </div>
                                <h3 className="font-semibold text-slate-900">Cartão de Crédito</h3>
                                <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded-full font-bold">EM BREVE</span>
                            </div>
                        </div>

                    </CardContent>
                    <CardFooter className="bg-slate-50 border-t border-slate-100 p-4 text-center">
                        <p className="text-xs text-slate-400 w-full">
                            Este pagamento é processado via ProxyPaySeguro.
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
