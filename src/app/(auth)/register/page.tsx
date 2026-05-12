"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterInput } from "@/lib/validators/auth";
import { registerUser } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Loader2, Star, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterInput>({
        resolver: zodResolver(registerSchema),
    });

    async function onSubmit(data: RegisterInput) {
        setIsPending(true);
        setError(null);
        try {
            const result = await registerUser(data);
            if (result.success) {
                router.push("/login?registered=true");
            } else {
                setError(result.error || "Ocorreu um erro desconhecido.");
            }
        } catch (err) {
            console.error(err)
            setError("Falha na conexão. Verifique sua internet.");
        } finally {
            setIsPending(false);
        }
    }

    return (
        <div className="flex min-h-screen font-sans text-white bg-slate-900">

            {/* LEFT SIDE: FORM (40-50%) */}
            <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-20 xl:px-24 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 relative z-20">
                <div className="w-full max-w-md mx-auto space-y-8">
                    <div className="space-y-2">
                        <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold mb-6 hover:opacity-80 transition-opacity text-indigo-400">
                            <Globe className="w-6 h-6" />
                            <span>KwanzaPay</span>
                        </Link>
                        <h1 className="text-4xl font-bold tracking-tight text-white">Criar Nova Conta</h1>
                        <p className="text-slate-400 text-lg">
                            Junte-se à revolução financeira angolana.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        {error && (
                            <div className="rounded-xl bg-red-500/10 p-4 text-center text-sm text-red-400 border border-red-500/20">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">Nome Completo</Label>
                                <Input
                                    placeholder="Ex: João Manuel"
                                    {...register("name")}
                                    className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500"
                                />
                                {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300">Telefone</Label>
                                <Input
                                    placeholder="923 000 000"
                                    type="tel"
                                    {...register("phoneNumber")}
                                    className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500"
                                />
                                {errors.phoneNumber && <p className="text-xs text-red-400">{errors.phoneNumber.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300">Email (Opcional)</Label>
                                <Input
                                    placeholder="joao@exemplo.com"
                                    type="email"
                                    {...register("email")}
                                    className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-300">Senha</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        {...register("password")}
                                        className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500"
                                    />
                                    {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-slate-300">Confirmar</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        {...register("confirmPassword")}
                                        className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500"
                                    />
                                    {errors.confirmPassword && <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>}
                                </div>
                            </div>
                        </div>

                        <Button type="submit" className="w-full h-14 text-lg font-bold bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.01] mt-6" disabled={isPending}>
                            {isPending ? <Loader2 className="animate-spin" /> : "Criar Conta Gratuita"}
                        </Button>
                    </form>

                    <p className="text-center text-slate-500">
                        Já tem conta? <Link href="/login" className="text-indigo-400 font-bold hover:underline">Entrar</Link>
                    </p>
                </div>
                <div className="mt-10 text-center text-xs text-slate-600">
                    &copy; 2025 KwanzaPay. Termos e Privacidade.
                </div>
            </div>

            {/* RIGHT SIDE: VISUAL (Different content than Login for variety) */}
            <div className="hidden lg:flex flex-1 relative bg-indigo-600 overflow-hidden items-center justify-center">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-500 via-indigo-700 to-indigo-900"></div>

                <div className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '30px 30px' }}>
                </div>

                {/* Visual Elements for Register */}
                <div className="relative z-10 flex flex-col items-center justify-center space-y-8">
                    {/* Big Shield Icon for Security trust during signup */}
                    <div className="w-64 h-64 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-3xl shadow-2xl animate-float-slow border border-white/20">
                        <ShieldCheck className="w-32 h-32 text-white drop-shadow-lg" />
                    </div>

                    <div className="text-center max-w-lg px-6">
                        <h2 className="text-3xl font-bold text-white mb-4">Segurança de Nível Bancário</h2>
                        <p className="text-indigo-100 text-lg">
                            Os seus dados são protegidos com encriptação de ponta a ponta. Crie a sua conta com total confiança.
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
}
