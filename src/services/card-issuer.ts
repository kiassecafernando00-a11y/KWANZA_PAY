/**
 * Card Issuer Service
 * Simulates a Processor like Marqeta or Stripe Issuing.
 * Handles PAN generation with Luhn validation.
 */

// IIN (Issuer Identification Numbers) - Real ranges reserved for testing/private use or standard
const IINS = {
    VISA: "424242", // Standard Test Visa
    MASTERCARD: "555555" // Standard Test Mastercard
};

export class CardIssuerService {

    /**
     * Generates a valid Credit Card number using Luhn Algorithm
     */
    static generatePAN(brand: "VISA" | "MASTERCARD"): string {
        const prefix = brand === "VISA" ? IINS.VISA : IINS.MASTERCARD;
        const length = 16;

        // Generate random digits for the middle
        // We need (length - prefix_length - 1_check_digit) random numbers
        let pan = prefix;
        while (pan.length < length - 1) {
            pan += Math.floor(Math.random() * 10).toString();
        }

        // Calculate Check Digit
        const checkDigit = this.calculateLuhnCheckDigit(pan);
        return pan + checkDigit;
    }

    static generateCVV(): string {
        return Math.floor(100 + Math.random() * 900).toString();
    }

    static generateExpiry(): { month: number; year: number } {
        const today = new Date();
        return {
            month: today.getMonth() + 1,
            year: today.getFullYear() + 3 // 3 Years validity
        };
    }

    /**
     * Calculates the Luhn check digit for a given partial number
     */
    private static calculateLuhnCheckDigit(partial: string): string {
        let sum = 0;
        let alternate = true;

        // Loop from right to left
        for (let i = partial.length - 1; i >= 0; i--) {
            let n = parseInt(partial.substring(i, i + 1));

            if (alternate) {
                n *= 2;
                if (n > 9) {
                    n = (n % 10) + 1;
                }
            }
            sum += n;
            alternate = !alternate;
        }

        const mod = sum % 10;
        // The check digit is what we need to add to make sum % 10 == 0
        return ((10 - mod) % 10).toString();
    }

    /**
     * Validates a PAN using Luhn Algorithm
     */
    static isValidPAN(pan: string): boolean {
        if (!/^\d+$/.test(pan)) return false;

        let sum = 0;
        let alternate = false;

        for (let i = pan.length - 1; i >= 0; i--) {
            let n = parseInt(pan.substring(i, i + 1));

            if (alternate) {
                n *= 2;
                if (n > 9) {
                    n = (n % 10) + 1;
                }
            }
            sum += n;
            alternate = !alternate;
        }

        return sum % 10 === 0;
    }
}
