# Regras e Guardrails — `nosso-caixa`

## O que NUNCA fazer / mexer
- **Nunca** faça commit, push ou abra PR para a branch `master` (ou `main`) — trabalhe exclusivamente a partir de `develop`.
- **Nunca** commite `.env`, tokens JWT, chaves do Gemini (`GOOGLE_API_KEY`) ou credenciais de banco.
- **Nunca** altere migrations já aplicadas em `backend/prisma/migrations/` sem criar uma nova migration.
- **Nunca** remova ou afrouxe o `authMiddleware` nem o isolamento por `groupId` (risco de acesso cruzado entre grupos).

## Cuidados obrigatórios
- **Operações financeiras e parcelamentos:** Use sempre `prisma.$transaction([])` para garantir atomicidade; nunca duplique despesas fixas no mesmo mês.
- **Integração IA (Gemini):** Sempre valide a resposta JSON da IA com `zod` e mantenha os mocks nos testes unitários para não consumir API real.
- **Economia de tokens:** Leia `docs/project-overview.md` antes de explorar arquivos; use `rg` antes de abrir código.

## O que SEMPRE deve existir no projeto
- `AGENTS.md` na raiz (apenas guardrails).
- `docs/project-overview.md` atualizado (máximo 50 linhas).
- Suíte de testes unitários (`cd backend && npm test`) passando e `backend/src/docs/swagger.json` atualizado ao criar/alterar rotas.
