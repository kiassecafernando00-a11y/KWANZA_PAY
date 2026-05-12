// Global types for KwanzaPay

export type CurrencyCode = "AOA" | "USD" | "EUR";

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}
