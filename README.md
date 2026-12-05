# 🚀 LAES API - Backend

Repositório principal da API do portal da **Liga Acadêmica de Engenharia de Software (LAES)**. Desenvolvido com **Clean Architecture**, **SOLID** e **Domain-Driven Design (DDD)**.

## 🛠 Stack Tecnológica

* **Linguagem:** TypeScript
* **Framework Backend:** NestJS
* **Banco de Dados Relacional:** PostgreSQL
* **ORM:** Prisma
* **Cache:** Redis / `ioredis`
* **Storage (S3-compatible):** Cloudflare R2 / `@aws-sdk/client-s3`
* **Testes:** Vitest / Supertest
* **Autenticação:** JWT / Passport / bcryptjs
* **Validação:** Zod
* **Infraestrutura Local:** Docker & Docker Compose

---

## 🚀 Como Rodar Localmente

1. Instale as dependências:
```bash
pnpm i
```

2. Configure o arquivo `.env` na raiz do projeto (use o `.env.example` como base).

3. Suba os containers do banco e do cache:
```bash
docker compose up -d
```

4. Rode as migrations:
```bash
pnpm prisma migrate dev
```

5. Inicie a aplicação:
```bash
pnpm run start:dev
```

---

## 📚 Documentação Técnica

Toda a documentação de arquitetura, fluxo de dados, diagramas e estratégias de infraestrutura (como o detalhamento do cache) estão centralizadas no nosso Notion.

Acesse através do link abaixo:
👉 **[Documentação Oficial - LAES Backend no Notion](https://www.notion.so/LAES-backend-documenta-o-319bf5a3dd2f8022b4b9d4dd1ed44b70)**

---
**LAES** - Liga Acadêmica de Engenharia de Software