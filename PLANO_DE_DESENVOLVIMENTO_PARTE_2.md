# Plano de Desenvolvimento - MeuFinanceiro (Parte 2)

> **Objetivo deste documento:** Estruturar o plano de evolução do **MeuFinanceiro** para a **Parte 2**, transformando o sistema acadêmico original em uma plataforma multi-usuário completa, com autenticação segura, controle de cartão de crédito, modo escuro e melhorias de experiência do usuário (UX).

---

## 1. Contexto e Escopo da Parte 2

* **Base de Partida:** Versão 1.0 concluída na `main` (commit `7dbcaf4`), com React 19 + Vite, Node.js 24 + Express, Prisma ORM 6 e PostgreSQL 16 via Docker Compose (porta `5433`).
* **Equipe:**
  * Guilherme Buratto Fernandes Walter
  * Jeferson Gomes Martins (Jeff)
* **Objetivos Principais da Parte 2:**
  1. **Refatoração & UX Base:** Modularizar o frontend (`App.jsx`), substituir `window.confirm` por modal customizado e adicionar seletor rápido de mês/ano no Dashboard.
  2. **Modo Escuro (Dark Mode):** Tema completo com persistência no `localStorage` e adaptação de gráficos.
  3. **Login e Multi-usuário:** Autenticação segura com JWT em Cookie `HttpOnly`, `bcrypt`, `rate limiting` e isolamento total de dados por `usuarioId`.
  4. **Cartão de Crédito:** Cadastro de cartões, controle de limite, compras à vista/parceladas e gestão de faturas por ciclo de fechamento/vencimento.
  5. **Evolução Analítica:** Gráfico de evolução mensal (Receitas × Despesas), metas por categoria e exportação de extrato (CSV).

---

## 2. Diretrizes de Trabalho e Padrão de Commits

1. **Execução em Partes Concretas:** Cada etapa é dividida em sub-tarefas atômicas. Executar uma tarefa por vez e validar o build/funcionamento antes de avançar.
2. **Padrão de Commits Obrigatório (Semantic Commits):**
   * Prefixo em inglês e descrição em português.
   * Exemplos: `refactor: ...`, `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`.
3. **Documentação Contínua:** Registrar todos os prompts, decisões de engenharia e validações no arquivo `DOCUMENTACAO_IA_PARTE_2.md`.

---

## 3. Roadmap de Etapas da Parte 2

### 🔹 Etapa 7: Refatoração Modular e Melhorias de UX Base
* **Objetivo:** Preparar o frontend para crescer de forma organizada antes de adicionar novas telas e regras.
* **✅ Parte 7.1 — Modularização do Frontend (CONCLUÍDA):**
  - Quebra do monolito `frontend/src/App.jsx` (1.346 linhas → ~350 linhas) em módulos dedicados:
    - `frontend/src/utils/formatters.js` (`PALETA_CORES`, `formatarMoeda`, `formatarData`).
    - `frontend/src/components/`: `Header.jsx`, `NavTabs.jsx`, `FeedbackAlert.jsx`, `CategoriaModal.jsx`, `MovimentacaoModal.jsx`.
    - `frontend/src/pages/`: `DashboardPage.jsx`, `MovimentacoesPage.jsx`, `CategoriasPage.jsx`.
  - Build validado via `npm.cmd run build` sem erros.
  - *Commit:* `refactor: modularizar componentes e paginas do frontend`
* **✅ Parte 7.2 — Modal de Confirmação e Erros Internos (CONCLUÍDA):**
  - Criação do componente `ConfirmModal.jsx` substituindo todos os `window.confirm()` nativos na exclusão de categorias e movimentações.
  - Exibição de erros de validação e API diretamente dentro de `CategoriaModal.jsx` e `MovimentacaoModal.jsx` via `FeedbackAlert`.
  - Build validado via `npm.cmd run build` sem erros.
  - *Commit:* `feat: adicionar modal de confirmacao customizado e alertas internos`
* **✅ Parte 7.3 — Seletor Rápido de Período no Dashboard (CONCLUÍDA):**
  - Conexão do Dashboard aos parâmetros `dataInicio` e `dataFim` do endpoint `GET /api/dashboard/resumo`.
  - Funções `formatarMesAno` e `obterIntervaloMes` adicionadas em `frontend/src/utils/formatters.js`.
  - Seletor rápido `< Mês Ano >` e alternador `Todos os períodos` implementados em `DashboardPage.jsx` e estilizados em `index.css` com responsividade mobile.
  - Build validado via `npm.cmd run build` sem erros.
  - *Commit:* `feat: adicionar seletor de mes e ano no dashboard`

---

### 🔹 Etapa 8: Modo Escuro (Dark Mode)
* **Objetivo:** Oferecer alternância fluida entre tema claro e escuro sem quebras de contraste.
* **✅ Parte 8.1 — Tokens de Tema e Conversão de Cores Fixas (CONCLUÍDA):**
  - Definição do tema `[data-theme="dark"]` em `frontend/src/index.css` com `color-scheme: dark` e paleta Slate/Emerald equilibrada.
  - Conversão de cores fixas restantes (hovers, bordas de alertas, backdrop de modais, scrollbars, card offline em `App.jsx` e tooltip do Recharts em `DashboardPage.jsx`) para variáveis CSS.
  - Build validado via `npm.cmd run build` sem erros.
  - *Commit:* `feat: definir variaveis css para suporte ao modo escuro`
* **✅ Parte 8.2 — Alternador de Tema e Persistência (CONCLUÍDA):**
  - Criação do `ThemeContext.jsx` em `frontend/src/contexts/` com persistência no `localStorage` (`meufinanceiro-theme`) e fallback para `prefers-color-scheme`.
  - Integração do `ThemeProvider` em `frontend/src/main.jsx`.
  - Adição do botão de alternância (`Modo Escuro` / `Modo Claro`) no `Header.jsx`, posicionado ao lado da marca conforme alinhado com o grupo.
  - Estilização `.header-left` e `.theme-toggle-btn` em `index.css` com suporte responsivo mobile.
  - Build validado via `npm.cmd run build` sem erros.
  - *Commit:* `feat: implementar alternancia e persistencia do modo escuro`

---

### 🔹 Etapa 9: Autenticação Segura e Multi-usuário
* **Objetivo:** Permitir que cada usuário tenha sua própria conta e seus dados financeiros isolados.
* **Arquitetura Definida:**
  - **Banco de Dados:** Prisma com relacionamentos e chaves estrangeiras (`Usuario` → `Categoria`, `Movimentacao`).
  - **Senhas:** Hash com `bcryptjs` (ou `Argon2id`).
  - **Autenticação:** JWT (`jsonwebtoken`).
  - **Sessão:** Cookie `HttpOnly`, `SameSite` e `Secure` (ativado em produção/HTTPS).
  - **Proteção e Autorização:** Middleware `authMiddleware` + filtro obrigatório por `usuarioId` em todas as queries.
  - **Segurança Adicional:** `express-rate-limit` no login, validação de e-mail único e segredos via `.env`.
* **Parte 9.1 — Modelagem de Usuário e Migração:**
  - Criar `model Usuario` no `schema.prisma`, adicionar `usuarioId` em `Categoria` e `Movimentacao`, e atualizar `.env.example` (`JWT_SECRET`, `FRONTEND_URL`).
  - *Commit sugerido:* `feat: modelar tabela de usuarios e relacionamentos no prisma`
* **Parte 9.2 — API de Autenticação (Cadastro, Login, Logout, Me):**
  - Implementar `authController.js`, `authRoutes.js`, `authMiddleware.js`, `cookie-parser`, `express-rate-limit` e criação automática das 12 categorias padrão ao cadastrar novo usuário.
  - *Commit sugerido:* `feat: implementar autenticacao jwt com cookies httponly e rate limiting`
* **Parte 9.3 — Isolamento Multi-usuário nos Controllers:**
  - Atualizar `categoriaController.js`, `movimentacaoController.js` e `dashboardController.js` para filtrar e validar `req.usuarioId` em todas as operações.
  - *Commit sugerido:* `feat: isolar categorias, movimentacoes e dashboard por usuario`
* **Parte 9.4 — Telas de Login, Cadastro e Sessão no Frontend:**
  - Configurar `credentials: 'include'` no `api.js` (e `credentials: true` no CORS do backend), criar `AuthContext`, páginas de Login/Cadastro e botão de Sair no header.
  - *Commit sugerido:* `feat: criar telas de login, cadastro e gerenciamento de sessao`

---

### 🔹 Etapa 10: Controle de Cartão de Crédito
* **Objetivo:** Gerenciar cartões, limites, compras parceladas e faturas mensais sem misturar com o saldo em conta.
* **Parte 10.1 — Modelagem de Cartões e Compras Parceladas:**
  - Criar `model CartaoCredito` (nome, limite, diaFechamento, diaVencimento, cor, `usuarioId`) e vincular lançamentos/parcelas no `schema.prisma`.
  - *Commit sugerido:* `feat: modelar cartoes de credito e compras parceladas no prisma`
* **Parte 10.2 — API de Cartões, Parcelamento e Faturas:**
  - Endpoints para CRUD de cartões, lançamento de compra à vista/parcelada (calculando o mês da fatura pelo dia de fechamento) e consulta/pagamento de fatura.
  - *Commit sugerido:* `feat: implementar api rest de cartoes de credito e faturas`
* **Parte 10.3 — Interface de Cartões e Faturas no Frontend:**
  - Nova aba **Cartões** exibindo limite total/usado/disponível, fatura do mês, histórico de compras parceladas e modal de lançamento no cartão.
  - *Commit sugerido:* `feat: implementar aba e modais de controle de cartao de credito`

---

### 🔹 Etapa 11: Evolução Analítica e Polimento Final
* **Objetivo:** Enriquecer a tomada de decisão financeira e garantir qualidade de entrega.
* **Parte 11.1 — Gráfico de Evolução Mensal (Receitas × Despesas):**
  - Endpoint e gráfico de barras/linhas (Recharts) comparando os últimos 6 meses no Dashboard.
  - *Commit sugerido:* `feat: adicionar grafico de evolucao mensal no dashboard`
* **Parte 11.2 — Metas por Categoria e Exportação CSV:**
  - Definição de teto mensal por categoria com barra de progresso e botão de exportar extrato filtrado em CSV.
  - *Commit sugerido:* `feat: implementar metas de gastos por categoria e exportacao csv`
* **Parte 11.3 — Testes Integrados e Revisão Final:**
  - Bateria de testes ponta a ponta (multi-usuário, cartões, modo escuro e responsividade mobile) e atualização final da documentação.
  - *Commit sugerido:* `docs: concluir testes e documentacao da parte 2`
