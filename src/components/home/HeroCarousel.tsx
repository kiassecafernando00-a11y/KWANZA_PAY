"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface HeroCarouselProps {
    banners: any[];
}

export function HeroCarousel({ banners }: HeroCarouselProps) {
    const [index, setIndex] = useState(0);

    // Auto-rotate if banners exist
    useEffect(() => {
        if (banners.length <= 1) return;
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % banners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [banners.length]);

    // If no banners, show default Hero
    if (banners.length === 0) {
        return (
            <div className="space-y-6">
                <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
                    Pagamentos globais, <span className="text-indigo-400">rápidos</span> e seguros
                </h1>
                <p className="text-gray-300 text-lg leading-relaxed">
                    Envie e receba dinheiro em qualquer lugar do mundo, com suporte a
                    múltiplas moedas, cartões virtuais e proteção antifraude avançada.
                </p>
                <div className="flex gap-4">
                    <Link href="/register">
                        <Button size="lg" className="rounded-2xl text-lg h-14 px-8 bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/30">
                            Começar Agora
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    const currentBanner = banners[index];

    return (
        <div className="relative h-[400px] w-full rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border border-white/10 group">
            <AnimatePresence mode="wait">
                <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    className="absolute inset-0"
                >
                    <img
                        src={currentBanner.imageUrl}
                        alt={currentBanner.title || "Banner"}
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/40 to-transparent p-10 flex flex-col justify-center max-w-2xl">
                        <motion.h2
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-4xl md:text-5xl font-bold text-white mb-4"
                        >
                            {currentBanner.title}
                        </motion.h2>
                        {currentBanner.link && (
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4 }}
                            >
                                <Link href={currentBanner.link}>
                                    <Button className="bg-white text-slate-900 hover:bg-slate-200 mt-4 rounded-xl font-bold">
                                        Saiba Mais
                                    </Button>
                                </Link>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Indicators */}
            <div className="absolute bottom-6 left-10 flex gap-2">
                {banners.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setIndex(i)}
                        className={`w-3 h-3 rounded-full transition-colors ${i === index ? 'bg-white' : 'bg-white/30'}`}
                    />
                ))}
            </div>
        </div>
    );
}
