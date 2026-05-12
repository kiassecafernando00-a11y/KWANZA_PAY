"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { SmartBot } from "@/services/bot-service";

const bot = new SmartBot();

// --- VISITOR ACTIONS ---

export async function initChat(visitorId: string | null) {
    try {
        // 1. Try to find existing OPEN chat for this visitor
        if (visitorId) {
            const existing = await prisma.supportChat.findFirst({
                where: { visitorId, status: "OPEN" },
                include: { messages: { orderBy: { createdAt: 'asc' } } }
            });
            if (existing) return { success: true, chat: existing };
        }

        // 2. Create new chat
        const newVisitorId = visitorId || Math.random().toString(36).substring(7);
        const chat = await prisma.supportChat.create({
            data: {
                visitorId: newVisitorId,
                status: "OPEN",
                messages: {
                    create: {
                        content: "Olá! Sou o assistente virtual do KwanzaPay. 🤖\n\nComo posso ajudar hoje? Escolha uma opção ou digite sua dúvida:\n\n1️⃣ Status de Transferência\n2️⃣ Problemas com Depósito\n3️⃣ Cartões Virtuais\n4️⃣ Falar com Atendente",
                        sender: "ADMIN"
                    }
                }
            },
            include: { messages: true }
        });

        return { success: true, chat, newVisitorId };
    } catch (error) {
        console.error("Init Chat Error:", error);
        return { success: false, error: "Erro ao iniciar chat." };
    }
}

export async function sendMessage(chatId: string, content: string, sender: "USER" | "ADMIN") {
    try {
        await prisma.supportMessage.create({
            data: {
                chatId,
                content,
                sender
            }
        });

        // Touch chat
        await prisma.supportChat.update({
            where: { id: chatId },
            data: { updatedAt: new Date() }
        });

        revalidatePath(`/admin/chat`);

        // Trigger Bot Response if sender is USER
        if (sender === "USER") {
            // We don't await this to keep UI snappy, or we can await if we want immediate reply
            // For server actions, better to await so the next poll catches it or use a background job/check
            await processBotResponse(chatId, content);
        }

        return { success: true };
    } catch (error) {
        console.error("Send Message Error:", error);
        return { success: false, error: "Erro ao enviar." };
    }
}

async function processBotResponse(chatId: string, userMessage: string) {
    try {
        // Artificial Delay for realism
        const start = Date.now();

        // Get Intelligent Response
        const response = await bot.processMessage(userMessage);

        // Ensure minimum "typing" time (e.g. 1s)
        const elapsed = Date.now() - start;
        if (elapsed < 1000) {
            await new Promise(resolve => setTimeout(resolve, 1000 - elapsed));
        }

        if (response) {
            await sendBotMessage(chatId, response);
        }
    } catch (error) {
        console.error("SmartBot Error:", error);
        // Optional: Send a fallback message if critical
        // await sendBotMessage(chatId, "Desculpe, estou com dificuldades técnicas momentâneas. 😵‍💫");
    }
}

async function sendBotMessage(chatId: string, content: string) {
    await prisma.supportMessage.create({
        data: {
            chatId,
            sender: "ADMIN",
            content
        }
    });
    revalidatePath(`/admin/chat`);
}

export async function pollMessages(chatId: string) {
    try {
        const messages = await prisma.supportMessage.findMany({
            where: { chatId },
            orderBy: { createdAt: 'asc' }
        });
        return { success: true, messages };
    } catch (error) {
        return { success: false, messages: [] };
    }
}

// --- ADMIN ACTIONS ---

export async function getAdminChats() {
    try {
        const chats = await prisma.supportChat.findMany({
            where: { status: "OPEN" },
            orderBy: { updatedAt: 'desc' },
            include: {
                messages: {
                    take: 1,
                    orderBy: { createdAt: 'desc' }
                },
                user: { select: { name: true, email: true } }
            }
        });
        return chats;
    } catch (error) {
        return [];
    }
}

export async function closeChat(chatId: string) {
    try {
        await prisma.supportChat.update({
            where: { id: chatId },
            data: { status: "CLOSED" }
        });
        revalidatePath("/admin/chat");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}
