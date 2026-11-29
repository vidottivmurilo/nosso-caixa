# Project Overview — `nosso-caixa`

Sistema de gestão financeira pessoal e familiar por grupos, com lançamento de transações via linguagem natural (IA), parcelamentos, despesas fixas, metas e dashboard.

## Stack
- **Backend (`backend/`):** Node.js, TypeScript (`tsx`), Express 5, Prisma 7 (`mariadb` adapter / MySQL), Zod, JWT, `bcryptjs`, `@google/genai`, Swagger (`GET /api-docs`), Vitest.
- **Mobile (`frontend/`):** React Native (Expo + TypeScript), NativeWind v4, Zustand, `expo-secure-store`, Axios.
- **Web (`frontend-web/`):** Aplicação web do projeto.

## Estrutura
- `backend/src/` — controllers, rotas MVC, `authMiddleware`, integração Gemini (`/ai/parse-transaction`)
- `backend/src/docs/swagger.json` — documentação OpenAPI
- `backend/prisma/` — schema, migrations e `seed.ts`
- `frontend/src/` — `AuthStack`/`AppStack`, store Zustand e telas mobile
- `frontend-web/` — interface web

## Módulos Principais
- Auth (JWT), Grupos (`OWNER`/`MEMBER`), Categorias & Transações, Parcelamentos atômicos, Despesas Fixas (`POST /generate-month`), IA Gemini, Dashboard agregado & Metas (`Savings`).

## Como rodar e testar
- **Backend dev:** `cd backend && npm run dev`
- **Testes unitários:** `cd backend && npx vitest run`
- **Prisma:** `cd backend && npm run build` (`prisma generate`)
