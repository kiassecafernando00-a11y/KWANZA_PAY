"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginInput } from "@/lib/validators/auth";
import { loginUser } from "@/app/actions/auth";
import { verify2FALogin } from "@/app/actions/verify-2fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Globe, Loader2, Star, CheckCircle2 } from "lucide-react";

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const registered = searchParams.get("registered");

    const [error, setError] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);
    const [requires2FA, setRequires2FA] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [token, setToken] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
    });

    async function onSubmit(data: LoginInput) {
        setIsPending(true);
        setError(null);
        try {
            const result = await loginUser(data);
            if (result.success) {
                if (result.requires2FA && result.userId) {
                    setRequires2FA(true);
                    setUserId(result.userId);
                    setIsPending(false);
                } else {
                    router.push("/dashboard");
                }
            } else {
                setError(result.error || "Ocorreu um erro desconhecido.");
                setIsPending(false);
            }
        } catch (err) {
            console.error(err)
            setError("Falha na conexão. Verifique sua internet.");
            setIsPending(false);
        }
    }

    async function handle2FA() {
        if (!userId) return;
        setIsPending(true);
        const res = await verify2FALogin(userId, token);
        if (res.success) {
            router.push("/dashboard");
        } else {
            setError(res.error || "Código inválido");
            setIsPending(false);
        }
    }

    // 2FA View (Kept Centered for Focus)
    if (requires2FA) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 px-4 font-sans text-white">
                <div className="w-full max-w-md space-y-6 rounded-3xl border border-white/10 bg-white/10 p-10 shadow-2xl backdrop-blur-md text-center">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 bg-indigo-500/20 rounded-full animate-pulse">
                            <ShieldCheck className="w-10 h-10 text-indigo-400" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold">Verificação em Duas Etapas</h2>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">Código de 6 Dígitos</Label>
                            <Input
                                value={token}
                                onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000 000"
                                className="h-14 bg-white/5 border-white/10 text-white text-center text-2xl tracking-[0.5em] font-mono rounded-xl focus-visible:ring-indigo-500"
                                autoFocus
                                onKeyDown={(e) => e.key === 'Enter' && handle2FA()}
                            />
                        </div>

                        {error && (
                            <div className="text-red-400 text-sm bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                                {error}
                            </div>
                        )}

                        <Button
                            onClick={handle2FA}
                            disabled={isPending || token.length !== 6}
                            className="w-full h-12 text-lg font-bold bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg transition-all"
                        >
                            {isPending ? <Loader2 className="animate-spin" /> : "Verificar"}
                        </Button>

                        <Button variant="link" className="text-slate-400" onClick={() => setRequires2FA(false)}>
                            Voltar ao Login
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    // MAIN SPLIT LAYOUT
    return (
        <div className="flex min-h-screen font-sans text-white bg-slate-900">

            {/* LEFT SIDE: LOGIN FORM (40-50%) */}
            <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-20 xl:px-24 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 relative z-20">
                <div className="w-full max-w-md mx-auto space-y-8">
                    {/* Header */}
                    <div className="space-y-2">
                        <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold mb-6 hover:opacity-80 transition-opacity text-indigo-400">
                            <Globe className="w-6 h-6" />
                            <span>KwanzaPay</span>
                        </Link>
                        <h1 className="text-4xl font-bold tracking-tight text-white">Bem-vindo de volta</h1>
                        <p className="text-slate-400 text-lg">
                            Insira os seus dados para aceder à sua conta.
                        </p>
                    </div>

                    {registered && (
                        <div className="rounded-xl bg-green-500/10 p-4 flex items-center gap-3 text-sm text-green-400 border border-green-500/20">
                            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                            <span>Conta criada com sucesso! Pode entrar agora.</span>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {error && (
                            <div className="rounded-xl bg-red-500/10 p-4 text-sm text-red-400 border border-red-500/20">
                                {error}
                            </div>
                        )}

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <Label className="text-slate-300">Telefone</Label>
                                <Input
                                    placeholder="923 000 000"
                                    type="tel"
                                    {...register("phoneNumber")}
                                    className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-slate-300">Palavra-passe</Label>
                                    <Link href="/forgot-password" className="text-xs text-indigo-400 hover:text-indigo-300">Recuperar senha</Link>
                                </div>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    {...register("password")}
                                    className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500"
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full h-14 text-lg font-bold bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.01]" disabled={isPending}>
                            {isPending ? <Loader2 className="animate-spin" /> : "Entrar na Conta"}
                        </Button>
                    </form>

                    <p className="text-center text-slate-500">
                        Não tem uma conta? <Link href="/register" className="text-indigo-400 font-bold hover:underline">Registar agora</Link>
                    </p>
                </div>

                <div className="mt-10 text-center text-xs text-slate-600">
                    &copy; 2025 KwanzaPay. By entering you agree to our Terms.
                </div>
            </div>

            {/* RIGHT SIDE: VISUAL IMPACT (Hidden on Mobile) */}
            <div className="hidden lg:flex flex-1 relative bg-indigo-600 overflow-hidden items-center justify-center">
                {/* Background Image/Gradient */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500 via-indigo-700 to-indigo-900"></div>

                {/* Pattern */}
                <div className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '30px 30px' }}>
                </div>

                {/* Globe Image centered */}
                <div className="relative z-10 w-[800px] h-[800px] pointer-events-none">
                    <img src="/globe-visual.png" className="w-full h-full object-contain animate-slow-spin-subtle opacity-90 drop-shadow-2xl mix-blend-overlay" />
                </div>

                {/* Floating Testimonial/Info */}
                <div className="absolute bottom-20 left-20 right-20 z-20">
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl">
                        <div className="flex items-center gap-1 mb-4 text-yellow-400">
                            <Star className="w-5 h-5 fill-current" />
                            <Star className="w-5 h-5 fill-current" />
                            <Star className="w-5 h-5 fill-current" />
                            <Star className="w-5 h-5 fill-current" />
                            <Star className="w-5 h-5 fill-current" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2 leading-tight">
                            "A forma mais simples de gerir os meus pagamentos internacionais em Angola."
                        </h3>
                        <p className="text-indigo-200 font-medium">
                            — Junte-se a mais de 10.000 clientes satisfeitos.
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-slate-900 text-white"><Loader2 className="h-10 w-10 animate-spin text-indigo-500" /></div>}>
            <LoginForm />
        </Suspense>
    );
}
