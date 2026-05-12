"use client";

import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MessageSquare, User, Send, CheckCircle, Clock } from "lucide-react";
import { sendMessage, pollMessages, closeChat } from "@/app/actions/chat";

interface ChatInboxProps {
    initialChats: any[];
}

export function ChatInbox({ initialChats }: ChatInboxProps) {
    const [chats, setChats] = useState(initialChats);
    const [selectedChat, setSelectedChat] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [inputText, setInputText] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial Selection
    useEffect(() => {
        if (chats.length > 0 && !selectedChat) {
            handleSelectChat(chats[0]);
        }
    }, [chats]);

    // Poll current chat logic
    useEffect(() => {
        if (!selectedChat) return;
        const interval = setInterval(async () => {
            const res = await pollMessages(selectedChat.id);
            if (res.success) {
                setMessages(res.messages);
            }
        }, 3000);
        return () => clearInterval(interval);
    }, [selectedChat]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSelectChat = async (chat: any) => {
        setSelectedChat(chat);
        const res = await pollMessages(chat.id);
        if (res.success) setMessages(res.messages);
    };

    const handleSend = async () => {
        if (!inputText.trim() || !selectedChat) return;

        const tempMsg = {
            id: Date.now().toString(),
            content: inputText,
            sender: "ADMIN",
            createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, tempMsg]);
        setInputText("");

        await sendMessage(selectedChat.id, tempMsg.content, "ADMIN");
    };

    return (
        <div className="h-[calc(100vh-120px)] grid grid-cols-12 gap-6 animate-in fade-in duration-500">
            {/* Sidebar List */}
            <Card className="col-span-4 flex flex-col overflow-hidden bg-white border-slate-200">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-indigo-500" />
                        Conversas Ativas
                        <Badge variant="secondary" className="ml-auto bg-indigo-100 text-indigo-700">
                            {chats.length}
                        </Badge>
                    </h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {chats.length === 0 && (
                        <div className="p-8 text-center text-slate-400 text-sm">
                            Nenhuma conversa ativa no momento.
                        </div>
                    )}
                    {chats.map(chat => (
                        <button
                            key={chat.id}
                            onClick={() => handleSelectChat(chat)}
                            className={`w-full text-left p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors flex items-start gap-3 ${selectedChat?.id === chat.id ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : ''}`}
                        >
                            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center shrink-0">
                                <User className="w-5 h-5 text-slate-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="font-bold text-sm text-slate-900 truncate">
                                        {chat.user?.name || `Visitante #${chat.visitorId.slice(0, 5)}`}
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                        {new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 truncate">
                                    {chat.messages[0]?.content || "Iniciou um chat..."}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            </Card>

            {/* Chat Area */}
            <Card className="col-span-8 flex flex-col overflow-hidden bg-white border-slate-200 shadow-lg">
                {selectedChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5 text-indigo-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        {selectedChat.user?.name || `Visitante #${selectedChat.visitorId}`}
                                    </h3>
                                    <div className="flex items-center gap-1 text-xs text-green-600">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                        Online
                                    </div>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="border-red-200 text-red-600 hover:bg-red-50"
                                onClick={async () => {
                                    await closeChat(selectedChat.id);
                                    setChats(prev => prev.filter(c => c.id !== selectedChat.id));
                                    setSelectedChat(null);
                                }}
                            >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Encerrar Conversa
                            </Button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.sender === 'ADMIN' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] rounded-xl p-4 text-sm shadow-sm ${msg.sender === 'ADMIN'
                                            ? 'bg-indigo-600 text-white rounded-br-none'
                                            : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                                        }`}>
                                        {msg.content}
                                        <div className={`text-[10px] mt-1 opacity-70 text-right`}>
                                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
                            <Input
                                placeholder="Digite sua resposta..."
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500"
                            />
                            <Button onClick={handleSend} className="bg-indigo-600 hover:bg-indigo-700">
                                <Send className="w-4 h-4 mr-2" />
                                Enviar
                            </Button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                        <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
                        <p>Selecione uma conversa para iniciar o atendimento.</p>
                    </div>
                )}
            </Card>
        </div>
    );
}
