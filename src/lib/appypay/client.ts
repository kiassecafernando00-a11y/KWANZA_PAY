import ky from 'ky';
import { AppyPayConfig, AppyPayTokenResponse } from '@/types/appypay';

// Variáveis de ambiente devem ser configuradas no .env
// APPYPAY_BASE_URL
// APPYPAY_CLIENT_ID
// APPYPAY_CLIENT_SECRET
// APPYPAY_RESOURCE_ID
// APPYPAY_AUTH_URL

const CONFIG: AppyPayConfig = {
    baseUrl: process.env.APPYPAY_BASE_URL || 'https://gwy-api-tst.appypay.co.ao/v2.0',
    authUrl: process.env.APPYPAY_AUTH_URL || 'https://login.microsoftonline.com/appypaydev.onmicrosoft.com/oauth2/token',
    clientId: process.env.APPYPAY_CLIENT_ID || '',
    clientSecret: process.env.APPYPAY_CLIENT_SECRET || '',
    resourceId: process.env.APPYPAY_RESOURCE_ID || ''
};

interface TokenCache {
    token: string | null;
    expiresAt: number | null;
}

// Simple in-memory cache for the token
let tokenCache: TokenCache = {
    token: null,
    expiresAt: null
};

async function getAccessToken(): Promise<string> {
    const now = Date.now();
    if (tokenCache.token && tokenCache.expiresAt && now < tokenCache.expiresAt) {
        return tokenCache.token;
    }

    try {
        const formData = new URLSearchParams();
        formData.append('grant_type', 'client_credentials');
        formData.append('client_id', CONFIG.clientId);
        formData.append('client_secret', CONFIG.clientSecret);
        formData.append('resource', CONFIG.resourceId);

        // Using the specific Auth URL from the separate auth spec
        const response = await ky.post(CONFIG.authUrl, {
            body: formData,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        }).json<AppyPayTokenResponse>();

        tokenCache = {
            token: response.access_token,
            // Subtract 60 seconds for safety margin
            expiresAt: now + (response.expires_in * 1000) - 60000
        };

        return response.access_token;
    } catch (error) {
        console.error('Failed to authenticate with AppyPay:', error);
        throw new Error('Authentication failed');
    }
}

export const appyPayClient = ky.create({
    prefixUrl: CONFIG.baseUrl,
    hooks: {
        beforeRequest: [
            async (request) => {
                // Skip auth for token endpoint
                if (request.url.includes('/token')) return;

                const token = await getAccessToken();
                request.headers.set('Authorization', `Bearer ${token}`);
                request.headers.set('Accept-Language', 'pt'); // Default to Portuguese
            }
        ]
    }
});

export const getAppyPayConfig = () => CONFIG;
