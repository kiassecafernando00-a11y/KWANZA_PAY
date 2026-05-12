export interface MulticaixaReference {
    entity: string;
    reference: string;
    amount: number;
    expiresAt: Date;
}

export function generateMulticaixaReference(amount: number): MulticaixaReference {
    // Simulate standard Angolan 9-digit reference
    const randomRef = Math.floor(100000000 + Math.random() * 900000000).toString();

    return {
        entity: "00123", // Example KwanzaPay Entity ID
        reference: randomRef,
        amount: amount,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    };
}
