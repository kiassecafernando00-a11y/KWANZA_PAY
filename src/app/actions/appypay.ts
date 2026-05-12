'use server'

import { appyPayClient } from '@/lib/appypay/client';
import {
    CreateChargeRequest,
    ChargeResponse,
    AsyncChargeResponse,
    RefundRequest,
    CreateMandateRequest,
    AppyPayError
} from '@/types/appypay';
import { HTTPError } from 'ky';

// Helper function to handle API errors
async function handleApiCall<T>(apiCall: () => Promise<T>): Promise<{ success: boolean; data?: T; error?: string }> {
    try {
        const data = await apiCall();
        return { success: true, data };
    } catch (error) {
        let errorMessage = 'An unexpected error occurred';

        if (error instanceof HTTPError) {
            try {
                const errorBody = await error.response.json() as AppyPayError;
                errorMessage = errorBody.error_description || errorBody.message || errorBody.error || error.message;
            } catch {
                errorMessage = error.message;
            }
        } else if (error instanceof Error) {
            errorMessage = error.message;
        }

        console.error('AppyPay API Error:', errorMessage);
        return { success: false, error: errorMessage };
    }
}

/**
 * Charges
 */

export async function createCharge(data: CreateChargeRequest) {
    return handleApiCall<ChargeResponse | AsyncChargeResponse>(() =>
        appyPayClient.post('charges', { json: data }).json()
    );
}

export async function getCharge(merchantTransactionId: string) {
    return handleApiCall<ChargeResponse>(() =>
        // Spec allows searching by merchantTransactionId in query params: ?merchantTransactionId=...
        // Or getting list. The endpoint get-charges returns a list basically.
        // If we want a specific one by ID, we use /charges/{id}.
        // But usually we track by our ID. Let's use the list filter as per spec example.
        appyPayClient.get('charges', {
            searchParams: { merchantTransactionId }
        }).json()
    );
}

/**
 * Refunds
 */

export async function createRefund(chargeId: string, data: RefundRequest) {
    return handleApiCall<any>(() =>
        appyPayClient.post(`refunds/${chargeId}`, { json: data }).json()
    );
}

/**
 * Direct Debit Mandates
 */

export async function createMandate(data: CreateMandateRequest) {
    // Note: Creating a mandate usually requires multipart/form-data if signature file is present.
    // Ideally we handle file uploads separately. For SAP mandates (paperless), signature is omitted.
    // Assuming JSON for now as per simple flow, but client might need FormData adjustment if file upload is needed.

    // Check if we need FormData
    // if ((data as any).debitorSignature) {
    //    // Complex handling for FormData in Server Actions -> API might be needed here
    //    // For now, let's assume standard JSON or handle this later if file upload is required.
    //    // The Spec says "requestBody: content: multipart/form-data".
    //    // Ky supports FormData.

    //    // This is a placeholder for simple mandates.
    //    return { success: false, error: "Signature upload not yet implemented via Server Actions" };
    // }

    return handleApiCall<any>(() =>
        appyPayClient.post('direct-debit/mandates', { json: data }).json()
    );
}
