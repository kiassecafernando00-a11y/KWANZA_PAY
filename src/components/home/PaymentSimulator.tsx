"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/components/ui/select";
import { Send } from "lucide-react";
import Link from "next/link";

export function PaymentSimulator() {
    return (
        <Card className="bg-white/10 border-white/20 rounded-3xl backdrop-blur-md shadow-2xl">
            <CardContent className="p-8 space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-3 text-white">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                        <Send className="w-6 h-6 text-indigo-400" />
                    </div>
                    Nova Transação
                </h2>

                <div className="space-y-4">
                    <div className="flex gap-2">
                        <Input placeholder="Valor" type="number" className="h-12 bg-white/5 border-white/10 text-white placeholder:text-gray-400 text-lg rounded-xl focus-visible:ring-indigo-500" />
                        <Select defaultValue="AOA">
                            <SelectTrigger className="w-[140px] h-12 bg-white/5 border-white/10 text-white rounded-xl focus:ring-indigo-500">
                                <SelectValue placeholder="Moeda" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700 text-white">
                                <SelectItem value="USD">USD</SelectItem>
                                <SelectItem value="EUR">EUR</SelectItem>
                                <SelectItem value="AOA">AOA</SelectItem>
                                <SelectItem value="GBP">GBP</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Input placeholder="Destinatário (Email ou IBAN)" className="h-12 bg-white/5 border-white/10 text-white placeholder:text-gray-400 text-lg rounded-xl focus-visible:ring-indigo-500" />
                </div>

                <Link href="/login?intent=transfer" className="w-full">
                    <Button className="w-full h-12 rounded-xl text-lg font-bold bg-indigo-600 hover:bg-indigo-500 shadow-lg transition-all hover:scale-[1.02]">
                        Enviar Pagamento
                    </Button>
                </Link>

                <div className="text-center text-xs text-gray-400">
                    Processamento seguro e criptografado
                </div>
            </CardContent>
        </Card>
    );
}
