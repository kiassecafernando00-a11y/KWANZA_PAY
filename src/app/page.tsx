import { getPublicContent } from "@/app/actions/public";
import { AnnouncementBar } from "@/components/home/AnnouncementBar";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { PaymentSimulator } from "@/components/home/PaymentSimulator";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, CreditCard, ShieldCheck, Zap, Smartphone, ArrowRight, Building2, Lock } from "lucide-react";
import Link from "next/link";

export default async function GlobalPaymentPlatform() {
  const { banners, announcement, systemConfig } = await getPublicContent();

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col relative overflow-hidden selection:bg-indigo-500/30">

      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-indigo-900/20 via-slate-950 to-slate-950 pointer-events-none" />
      <div className="absolute -top-[20%] right-0 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute top-[20%] left-[-10%] w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      <AnnouncementBar announcement={announcement} />

      {/* Header */}
      <header className="container mx-auto px-6 py-6 flex justify-between items-center relative z-50">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
          <div className="bg-gradient-to-tr from-indigo-500 to-violet-500 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all">
            <Globe className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">{systemConfig?.platformName || "KwanzaPay"}</span>
        </Link>
        <div className="flex gap-4 items-center">
          <Link href="/login">
            <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/5 rounded-xl px-6">Login</Button>
          </Link>
          <Link href="/register">
            <Button className="rounded-xl bg-white text-slate-950 hover:bg-indigo-50 font-bold px-6 shadow-xl shadow-white/5 hover:shadow-white/10 transition-all">
              Criar Conta
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 relative z-10 flex flex-col gap-32 pb-20">

        {/* Hero Section */}
        <section className="grid lg:grid-cols-2 gap-16 items-center mt-12 md:mt-20">
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-sm font-medium text-emerald-400">Sistema Financeiro Global</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
              O Futuro dos <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-400 animate-gradient">Pagamentos</span>
            </h1>

            <p className="text-lg text-slate-400 max-w-xl leading-relaxed">
              Uma expericência bancária completa, desenhada para a era digital.
              Sem fronteiras, sem taxas ocultas e com segurança de nível militar.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/register">
                <Button size="lg" className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg shadow-lg shadow-indigo-600/25 transition-all hover:scale-105">
                  Começar Agora <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-2xl border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white font-medium text-lg backdrop-blur-sm">
                Saber Mais
              </Button>
            </div>

            <div className="flex items-center gap-6 pt-8 text-slate-500 text-sm font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span>Regulado pelo BNA</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-slate-700" />
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-indigo-500" />
                <span>Encriptação 256-bit</span>
              </div>
            </div>
          </div>

          <div className="relative animate-in fade-in slide-in-from-right-8 duration-1000 delay-200">
            {/* Abstract Glow behind simulator */}
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/30 to-violet-600/30 blur-[60px] rounded-full" />
            <div className="relative transform hover:scale-[1.02] transition-transform duration-500">
              <PaymentSimulator />
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section>
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Tecnologia que impulsiona</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Ferramentas financeiras poderosas para pessoas e empresas que exigem excelência.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-white/5 border-white/10 rounded-[2rem] hover:bg-white/10 transition-all duration-300 group cursor-default shadow-xl">
              <CardContent className="p-8 space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-violet-500/20 rounded-2xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform duration-500">
                  <CreditCard className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-3 text-white">Cartões Virtuais Inteligentes</h3>
                  <p className="text-slate-400 leading-relaxed">
                    Gere cartões ilimitados para compras online, assinaturas e viagens.
                    Controle total com congelamento instantâneo.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10 rounded-[2rem] hover:bg-white/10 transition-all duration-300 group cursor-default shadow-xl">
              <CardContent className="p-8 space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform duration-500">
                  <ShieldCheck className="w-8 h-8 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-3 text-white">Segurança de Nível Bancário</h3>
                  <p className="text-slate-400 leading-relaxed">
                    Protegemos seu capital com autenticação biométrica, 3D Secure e
                    monitoramento de fraude em tempo real.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10 rounded-[2rem] hover:bg-white/10 transition-all duration-300 group cursor-default shadow-xl">
              <CardContent className="p-8 space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform duration-500">
                  <Globe className="w-8 h-8 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-3 text-white">Câmbio Real e Transparente</h3>
                  <p className="text-slate-400 leading-relaxed">
                    Converta moedas instantaneamente com as taxas de mercado real.
                    Sem spread escondido, apenas transparência.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Stats / Trust Section */}
        <section className="bg-white/5 rounded-[3rem] p-12 border border-white/10 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="grid md:grid-cols-4 gap-8 relative z-10">
            <div className="text-center md:text-left space-y-2">
              <h4 className="text-4xl font-bold text-white tracking-tight">2M+</h4>
              <p className="text-slate-400 font-medium uppercase text-sm tracking-widest">Usuários Ativos</p>
            </div>
            <div className="text-center md:text-left space-y-2">
              <h4 className="text-4xl font-bold text-white tracking-tight">Kz 50B+</h4>
              <p className="text-slate-400 font-medium uppercase text-sm tracking-widest">Transacionados</p>
            </div>
            <div className="text-center md:text-left space-y-2">
              <h4 className="text-4xl font-bold text-white tracking-tight">99.9%</h4>
              <p className="text-slate-400 font-medium uppercase text-sm tracking-widest">Uptime</p>
            </div>
            <div className="text-center md:text-left space-y-2">
              <h4 className="text-4xl font-bold text-white tracking-tight">24/7</h4>
              <p className="text-slate-400 font-medium uppercase text-sm tracking-widest">Suporte Humano</p>
            </div>
          </div>
        </section>

      </main>

      <Footer config={systemConfig} />
      <ChatWidget />
    </div>
  );
}
