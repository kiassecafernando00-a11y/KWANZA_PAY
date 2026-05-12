"use server";

import { registerSchema, RegisterInput, loginSchema, LoginInput } from "@/lib/validators/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { User } from "@prisma/client";
import { redirect } from "next/navigation";



export async function registerUser(data: RegisterInput) {
    const result = registerSchema.safeParse(data);

    if (!result.success) {
        return { success: false, error: "Dados inválidos." };
    }

    const { name, phoneNumber, email, password } = result.data;

    // Normalize phone number (remove +244 or 00244 if present to store just 9xxxxxxxx)
    const normalizedPhone = phoneNumber.replace(/^(?:\+244|00244)/, "");

    try {
        // Check if user already exists
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { phoneNumber: normalizedPhone },
                    { email: email || undefined }, // Only check email if provided
                ],
            },
        });

        if (existingUser) {
            return { success: false, error: "Este número de telefone ou email já está registado." };
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        // inside registerUser
        // Transaction: Create User AND initial Default Wallet (AOA)
        const newUser = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    name,
                    phoneNumber: normalizedPhone,
                    email: email || null,
                    passwordHash: hashedPassword,
                },
            });

            await tx.wallet.create({
                data: {
                    userId: user.id,
                    currency: "AOA",
                    balance: 0.0,
                },
            });

            return user;
        });

        // Log the registration action after successful transaction
        if (newUser) {
            await logAudit(newUser.id, "REGISTER", { email: newUser.email, phoneNumber: newUser.phoneNumber });
        }

        return { success: true };
    } catch (error) {
        console.error("Registration Error:", error);
        return { success: false, error: "Erro interno ao criar conta. Tente novamente." };
    }
}

export async function loginUser(data: LoginInput) {
    const result = loginSchema.safeParse(data);

    if (!result.success) {
        return { success: false, error: "Dados inválidos." };
    }

    const { phoneNumber, password } = result.data;
    const normalizedPhone = phoneNumber.replace(/^(?:\+244|00244)/, "");

    try {
        const user = await prisma.user.findUnique({
            where: { phoneNumber: normalizedPhone },
        });

        if (!user) {
            // Generic error for security
            return { success: false, error: "Credenciais inválidas." };
        }

        const passwordMatch = await bcrypt.compare(password, user.passwordHash);

        if (!passwordMatch) {
            return { success: false, error: "Credenciais inválidas." };
        }

        if (user.twoFactorEnabled) {
            return { success: true, requires2FA: true, userId: user.id };
        }

        await createSession(user.id);
        await logAudit(user.id, "LOGIN", { method: "credentials" });

        return { success: true };
    } catch (error) {
        console.error("Login Error:", error);
        return { success: false, error: "Erro ao tentar entrar." };
    }
}
