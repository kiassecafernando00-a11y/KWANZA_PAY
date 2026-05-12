export interface AppyPayConfig {
    baseUrl: string;
    authUrl: string;
    clientId: string;
    clientSecret: string;
    resourceId: string; // Merchant Resource ID
}

export interface AppyPayTokenResponse {
    access_token: string;
    token_type: string;
    expires_in: number;
}

export type PaymentMethodType = 'GPO' | 'UMM' | 'REF' | 'SDD' | 'eTPA';

// --- Shared Components ---

export interface PaymentInfoGPO {
    phoneNumber: string;
}

export interface PaymentInfoUMM {
    phoneNumber: number; // API definition says integer for UMM, string for GPO? Double check. Spec says integer.
}

export interface PaymentInfoREF {
    referenceNumber?: string;
    dueDate?: string; // ISO Date time
}

export interface PaymentInfoSDD {
    mandateId: number;
    debitDate: string; // Date YYYY-MM-DD
    merchantReferenceNumber: string;
}

export interface PaymentInfoETPA {
    posCode: string;
}

// Union type for PaymentInfo
export type PaymentInfo =
    | PaymentInfoGPO
    | PaymentInfoUMM
    | PaymentInfoREF
    | PaymentInfoSDD
    | PaymentInfoETPA
    | Record<string, unknown>;

export interface ChargeOptions {
    MerchantOrigin?: string;
    SmartcardNumber?: string;
    [key: string]: string | undefined;
}

export interface ChargeNotify {
    name?: string;
    telephone?: string;
    email?: string;
    smsNotification?: boolean;
    emailNotification?: boolean;
}

// --- Requests ---

export interface CreateChargeRequest {
    amount: number;
    currency: string; // Default 'AOA'
    description?: string;
    merchantTransactionId: string;
    paymentMethod: string; // Format: TYPE_UUID
    paymentInfo?: PaymentInfo;
    options?: ChargeOptions;
    notify?: ChargeNotify;
}

export interface RefundRequest {
    amount: number;
    description?: string;
    merchantTransactionId?: string;
}

// --- Responses ---

export interface AppyPayError {
    error: string;
    error_description?: string;
    // Common HTTP error fields
    status?: number;
    message?: string;
}

export interface ChargeResponse {
    transactionId: string;
    merchantTransactionId: string;
    amount: number;
    currency: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED'; // Inferido
    paymentMethod: string;
    description?: string;
    referenceString?: string; // For REF
    createdAt: string;
}

export interface AsyncChargeResponse {
    status: string; // "Accepted"
    message: string;
}

// --- Mandates (Direct Debit) ---

export interface CreateMandateRequest {
    applicationId?: number;
    creditorAccId: number;
    currencyId: string;
    purposeCode: string;
    purposeCategoryCode?: string;
    mandateType: 'CAP' | 'SAP';
    frequencyType: 'ADHO' | 'DAIL' | 'MIAN' | 'MNTH' | 'QURT' | 'WEEK' | 'YEAR';
    merchantReferenceNumber: string;
    debitStartDate: string;
    debitEndDate?: string;
    debitDay?: number;
    serviceDescription: string;
    maxAmount?: number;
    debitorName: string;
    debitorNIF: string;
    debitorIBAN: string;
    debitorTelephone?: string;
    debitorEmail?: string;
    debitorSignaturePlace?: string;
    debitorSignatureDate?: string; // ISO
    // Signature file handling might need FormData, omitting binary field here for JSON body typically
}
