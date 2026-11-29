# Project Overview — `nosso-caixa`

Sistema de gestão financeira pessoal e familiar por grupos, com lançamento de transações via linguagem natural (IA), parcelamentos, despesas fixas, metas e dashboard.

## Stack
- **Backend (`backend/`):** Node.js, TypeScript (`tsx`), Express 5, Prisma 7 (`mariadb` adapter / MySQL), Zod, JWT, `bcryptjs`, `@google/genai`, Swagger (`GET /api-docs`), Vitest.
- **Frontend (`frontend/`):** React 19, TypeScript, Vite 8, React Router 7, Zustand 5, CSS Modules + Design System próprio (Light/Dark + PWA).

## Estrutura
- `backend/src/` — controllers, rotas MVC, `authMiddleware`, integração Gemini (`/ai/parse-transaction`)
- `backend/src/docs/swagger.json` — documentação OpenAPI
- `backend/prisma/` — schema, migrations e `seed.ts`
- `frontend/src/` — páginas (`Auth`, `Dashboard`, `Transactions`, `Groups`, `Profile`), layout responsivo (`Sidebar` + `BottomNav`), store Zustand e `api.ts`
- `frontend/public/` — ícones PWA (`icon.png`, `favicon.png`) e `manifest.webmanifest`

## Módulos Principais
- Auth (JWT), Grupos (`OWNER`/`MEMBER`), Categorias & Transações, Parcelamentos atômicos, Despesas Fixas (`POST /generate-month`), IA Gemini, Dashboard agregado & Metas (`Savings`).

## Como rodar e testar
- **Backend dev:** `cd backend && npm run dev`
- **Backend testes:** `cd backend && npx vitest run`
- **Frontend dev:** `cd frontend && npm run dev`
- **Frontend lint/build:** `cd frontend && npm run lint && npm run build`
