export function formatCurrency(amount: number | string, currency: string = "AOA") {
    const value = Number(amount);

    if (currency === "AOA") {
        // Custom formatting for Kwanza mostly used locally: "Kz 1.000,00"
        return new Intl.NumberFormat("pt-AO", {
            style: "currency",
            currency: "AOA",
            minimumFractionDigits: 2,
        }).format(value); // This often outputs "Kz" prefix
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
    }).format(value);
}
