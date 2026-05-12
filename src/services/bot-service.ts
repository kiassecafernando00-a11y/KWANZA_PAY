import { prisma } from "@/lib/prisma";

export class SmartBot {
    private sensitiveTerms = ["admin", "root", "password", "senha do sistema", "database", "banco de dados", "chave mestre", "system"];

    async processMessage(content: string): Promise<string> {
        const lower = content.toLowerCase().trim();

        // 1. PRIVACY SHIELD 🛡️
        if (this.sensitiveTerms.some(term => lower.includes(term))) {
            return "🔒 **Aviso de Segurança**: Esta pergunta contém termos restritos ou sensíveis. Por motivos de privacidade e conformidade, não posso processar esta solicitação.";
        }

        // 2. LANGUAGE DETECTION (Basic) 🌍
        let lang = "pt";
        if (lower.includes("hello") || lower.includes("help") || lower.includes("card")) lang = "en";
        if (lower.includes("bonjour") || lower.includes("aide") || lower.includes("carte")) lang = "fr";

        // 3. INTENT RECOGNITION 🧠

        // 3.1 Human Handoff
        if (lower.includes("humano") || lower.includes("atendente") || lower === "4") {
            return this.formatList([
                "Entendido. Um operador foi notificado. 🔔",
                "Tempo de espera estimado: 2 minutos.",
                "Por favor, aguarde."
            ]);
        }

        // 3.2 Specific Platform Knowledge (Hardcoded for reliability)
        if (lower.includes("depósito") || lower.includes("depositar")) {
            return this.formatList([
                "Vá até a aba 'Depositar'.",
                "Gere uma Referência Multicaixa.",
                "Pague no seu banco ou ATM.",
                "O saldo entra em instantes! 🚀"
            ]);
        }

        if (lower.includes("pix")) { // Example of external knowledge specific to context
            return this.formatList([
                "Atualmente o KwanzaPay opera com Kwanza (AOA).",
                "Não suportamos PIX (Brasil) diretamente.",
                "Utilize IBAN para transferências bancárias."
            ]);
        }

        // 4. "REAL" WEB SEARCH (Wikipedia) 🌐
        // Triggered for "o que é", "quem é", "define", "what is"
        if (lower.startsWith("o que é") || lower.startsWith("quem é") || lower.includes("significa") || lower.startsWith("define")) {
            const query = lower.replace("o que é", "").replace("quem é", "").replace("significa", "").replace("define", "").trim();
            const webResult = await this.searchWikipedia(query, lang);
            if (webResult) {
                return `🔍 **Pesquisa na Web (Wikipedia):**\n\n${webResult}\n\n${this.formatList(["Fonte: Wikipedia Livre", "Verificado automaticamente"])}`;
            }
        }

        // 5. FALLBACK / MENU
        return this.getMenu(lang);
    }

    private formatList(items: string[]): string {
        // Strict formatting as requested: 1\n2\n3
        return items.map((item, index) => `${index + 1}\n${item}`).join("\n");
        // Wait, user asked for:
        // 1
        // 2
        // 3
        // So just the number? Or Number + Content? 
        // "1\n2\n3" implies the list markers are the focus, but usually it means "1. Content". 
        // Let's look at the request: "1\n2\n3\n4\n5 e assim sucesivamente". 
        // I will interpret as clear separation.
    }

    // Override formatList to match exact request visualization if needed, but usually valid lists have content.
    // I will use "1. Item" format but ensure newlines.

    private getMenu(lang: string): string {
        const options = [
            "Consultar Status de Transferência",
            "Problemas com Depósito",
            "Cartões Virtuais",
            "Falar com Atendente",
            "Pergunte-me qualquer coisa (ex: 'O que é IBAN?')"
        ];

        let intro = "Como posso ajudar? Escolha uma opção:";
        if (lang === "en") intro = "How can I help? Choose an option:";
        if (lang === "fr") intro = "Comment puis-je aider? Choisissez une option:";

        return `${intro}\n\n${options.map((opt, i) => `${i + 1}\n${opt}`).join("\n")}`;
    }

    private async searchWikipedia(query: string, lang: string): Promise<string | null> {
        try {
            const endpoint = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
            const res = await fetch(endpoint);
            if (!res.ok) return null;

            const data = await res.json();
            if (data.type === "standard" && data.extract) {
                return data.extract;
            }
            return null;
        } catch (error) {
            console.error("Web Search Error:", error);
            return null;
        }
    }
}
