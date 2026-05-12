"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, X, Send, Phone } from "lucide-react";
import { initChat, sendMessage, pollMessages } from "@/app/actions/chat";
import { motion, AnimatePresence } from "framer-motion";

export function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<any[]>([]);
    const [inputText, setInputText] = useState("");
    const [chatId, setChatId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Load/Init Chat on Open
    useEffect(() => {
        if (isOpen && !chatId) {
            const visitorId = localStorage.getItem("kp_visitor_id");
            setIsLoading(true);
            initChat(visitorId).then(res => {
                if (res.success && res.chat) {
                    setChatId(res.chat.id);
                    setMessages(res.chat.messages);
                    if (res.newVisitorId) {
                        localStorage.setItem("kp_visitor_id", res.newVisitorId);
                    }
                }
                setIsLoading(false);
            });
        }
    }, [isOpen, chatId]);

    // Polling
    useEffect(() => {
        if (!isOpen || !chatId) return;
        const interval = setInterval(async () => {
            const res = await pollMessages(chatId);
            if (res.success) {
                setMessages(res.messages);
            }
        }, 3000); // Poll every 3s
        return () => clearInterval(interval);
    }, [isOpen, chatId]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async () => {
        if (!inputText.trim() || !chatId) return;

        // Optimistic UI
        const tempMsg = {
            id: Date.now().toString(),
            content: inputText,
            sender: "USER",
            createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, tempMsg]);
        setInputText("");

        await sendMessage(chatId, tempMsg.content, "USER");
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col z-50 overflow-hidden font-sans"
                    >
                        {/* Header */}
                        <div className="bg-slate-900 p-4 flex justify-between items-center text-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center">
                                    <MessageCircle className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold">Suporte KwanzaPay</h3>
                                    <p className="text-xs text-indigo-300">Geralmente responde em alguns minutos</p>
                                </div>
                            </div>
                            <Button size="icon" variant="ghost" className="hover:bg-white/10 text-white" onClick={() => setIsOpen(false)}>
                                <X className="w-5 h-5" />
                            </Button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 bg-slate-50 p-4 overflow-y-auto space-y-4">
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] rounded-xl p-3 text-sm ${msg.sender === 'USER'
                                        ? 'bg-indigo-600 text-white rounded-br-none'
                                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                                        }`}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && <div className="text-center text-xs text-slate-400">Conectando...</div>}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
                            <Input
                                placeholder="Digite sua mensagem..."
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500 text-slate-900 placeholder:text-slate-400"
                            />
                            <Button size="icon" onClick={handleSend} className="bg-indigo-600 hover:bg-indigo-700">
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Launcher */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-600/30 flex items-center justify-center z-50 hover:bg-indigo-700 transition-colors"
            >
                {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
            </motion.button>
        </>
    );
}
