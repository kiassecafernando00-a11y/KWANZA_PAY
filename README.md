# 🌍 KwanzaPay - O Futuro dos Pagamentos Digitais

![KwanzaPay Banner](https://img.shields.io/badge/Status-Desenvolvimento-green?style=for-the-badge&logo=next.js)
![Licença](https://img.shields.io/badge/Licen%C3%A7a-Privada-red?style=for-the-badge)
![Tech](https://img.shields.io/badge/Stack-Next.js%20%7C%20Prisma%20%7C%20Tailwind-blue?style=for-the-badge)

**KwanzaPay** é uma plataforma financeira global completa, desenhada para a era digital. Oferecemos uma experiência bancária moderna, sem fronteiras e com segurança de nível militar, regulada pelas normas do BNA.

---

## 🚀 Funcionalidades Principais

- 💳 **Cartões Virtuais Inteligentes**: Gere cartões ilimitados para compras online e assinaturas.
- 🔒 **Segurança de Nível Bancário**: Proteção com autenticação biométrica, 2D Secure e monitoramento em tempo real.
- 💱 **Câmbio Transparente**: Conversão de moedas com taxas de mercado real, sem taxas ocultas.
- 📊 **Dashboard Completo**: Gestão total de gastos, receitas e cartões em uma interface intuitiva.
- 🏢 **Painel Administrativo**: Gestão de usuários, transações e configurações globais do sistema.
- ⚡ **Pagamentos Instantâneos**: Transferências e pagamentos processados em segundos.

---

## 🛠️ Tecnologias Utilizadas

O projeto foi construído com as tecnologias mais modernas do mercado:

- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/)
- **Banco de Dados**: [PostgreSQL](https://www.postgresql.org/) com [Prisma ORM](https://www.prisma.io/)
- **Componentes UI**: [Radix UI](https://www.radix-ui.com/) & [Lucide Icons](https://lucide.dev/)
- **Animações**: [Framer Motion](https://www.framer.com/motion/)
- **Segurança**: [Jose](https://github.com/panva/jose) (JWT), [Bcrypt](https://github.com/kelektiv/node.bcrypt.js)
- **Utilitários**: [Zod](https://zod.dev/) (Validação), [React Hook Form](https://react-hook-form.com/)

---

## ⚙️ Como Executar o Projeto

### Pré-requisitos

- Node.js 18 ou superior
- Instância de PostgreSQL rodando
- Git

### Instalação

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/kiassecafernando00-a11y/KWANZA_PAY.git
   cd KWANZA_PAY
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz do projeto e adicione as seguintes chaves (use o `.env.example` como base se disponível):
   ```env
   DATABASE_URL="postgresql://usuario:senha@localhost:5432/kwanzapay"
   JWT_SECRET="seu_segredo_aqui"
   ```

4. **Prepare o banco de dados:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 🔒 Segurança e Compliance

A KwanzaPay prioriza a segurança dos dados e fundos dos usuários. Utilizamos encriptação de 256 bits e seguimos rigorosamente as diretrizes de compliance financeiro.

---

## 📞 Suporte

Para suporte ou dúvidas sobre a plataforma, entre em contato através do nosso Chat Widget integrado ou pelos canais oficiais de atendimento.

---

Desenvolvido com ❤️ para transformar o sistema financeiro.
