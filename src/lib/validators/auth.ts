import { z } from "zod";

// Regex for Angolan Phone Numbers: Starts with 9, followed by 8 diigts.
// Adapting for occasional +244 prefix input by user.
const angolanPhoneRegex = /^(?:\+244|00244)?9\d{8}$/;

export const registerSchema = z.object({
    name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres"),
    phoneNumber: z
        .string()
        .regex(angolanPhoneRegex, "Insira um número de telefone angolano válido (ex: 923456789)"),
    email: z.string().email("Email inválido").optional().or(z.literal("")),
    password: z.string().min(8, "A palavra-passe deve ter pelo menos 8 caracteres"),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "As palavras-passe não coincidem",
    path: ["confirmPassword"],
});

export const loginSchema = z.object({
    phoneNumber: z.string().min(1, "O telefone é obrigatório"), // Let backend handle strict validation logic or keep loose for UI
    password: z.string().min(1, "A palavra-passe é obrigatória"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
