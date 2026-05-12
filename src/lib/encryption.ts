import crypto from "crypto";

// In a real app, this key must be in a secure environment variable (HSM/Vault)
// For this "realistic demo", we use a fixed server-side secret
// FIXED DEV KEY for persistence. In prod, set CARD_ENCRYPTION_KEY env var!
const ENCRYPTION_KEY = process.env.CARD_ENCRYPTION_KEY || "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";
const IV_LENGTH = 16; // AES block size

export function encryptCardData(text: string): string {
    if (!text) return "";
    // If key is randomly generated on startup (dev mode), data persists only in memory session context effectively
    // For persistence across restarts, ensure ENV var is set. 
    // We'll fallback to a static key for dev stability if env is missing, BUT warn about it.
    const key = Buffer.from(ENCRYPTION_KEY.padEnd(64, '0').slice(0, 64), 'hex'); // Ensure 32 bytes

    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);

    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    return iv.toString("hex") + ":" + encrypted.toString("hex");
}

export function decryptCardData(text: string): string {
    if (!text) return "";

    const textParts = text.split(":");
    const iv = Buffer.from(textParts.shift()!, "hex");
    const encryptedText = Buffer.from(textParts.join(":"), "hex");

    const key = Buffer.from(ENCRYPTION_KEY.padEnd(64, '0').slice(0, 64), 'hex');

    const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);

    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString();
}
