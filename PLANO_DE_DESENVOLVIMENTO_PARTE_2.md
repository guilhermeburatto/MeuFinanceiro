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

### ✅ Etapa 9: Autenticação Segura e Multi-usuário (CONCLUÍDA POR GUILHERME BURATTO)
**Responsável:** Guilherme Buratto
* **Objetivo:** Permitir que cada usuário tenha sua própria conta e seus dados financeiros isolados com segurança.

**Instruções de Inicialização para o Guilherme:**
1. Atualizar o repositório local antes de iniciar qualquer alteração:
   ```bash
   git pull origin main
   ```
2. Subir o container Docker (`docker compose up -d`) e confirmar que backend (`cd backend && npm run dev`) e frontend (`cd frontend && npm run dev`) estão funcionando com o Modo Escuro e o Seletor de Mês/Ano recém-implementados pelo Jeff.
3. Instalar as novas dependências de segurança no `backend/`:
   ```bash
   cd backend
   npm install bcryptjs jsonwebtoken cookie-parser express-rate-limit
   ```

**Arquitetura Definida (Obrigatória):**
* **Banco de Dados:** Prisma com relacionamentos e chaves estrangeiras (`Usuario` → `Categoria`, `Movimentacao`).
* **Senhas:** Hash seguro com `bcryptjs` (nunca armazenar ou retornar senha em texto puro).
* **Autenticação:** JWT (`jsonwebtoken`).
* **Sessão:** Cookie `HttpOnly`, `SameSite: 'lax'` e `Secure: process.env.NODE_ENV === 'production'` (para funcionar em `http://localhost` no dev e exigir HTTPS em produção).
* **Proteção e Autorização:** Middleware `authMiddleware` + filtro obrigatório por `req.usuarioId` em todas as operações.
* **Segurança Adicional:** `express-rate-limit` no login, validação de e-mail único (`@unique`) e segredos (`JWT_SECRET`, `FRONTEND_URL`) via `.env`.

**Escopo Dividido em Partes Concretas:**
* **✅ Parte 9.1 — Modelagem de Usuário e Migração (CONCLUÍDA):**
  - Instalação das dependências de segurança no backend (`bcryptjs`, `jsonwebtoken`, `cookie-parser`, `express-rate-limit`).
  - Criação do `model Usuario` (`id`, `nome`, `email` único, `senhaHash`, `criadoEm`) e adição da FK `usuarioId` (`onDelete: Cascade`) com índices em `Categoria` e `Movimentacao` no `backend/prisma/schema.prisma`.
  - Migração `20261207185309_add_usuarios_relacionamentos` gerada e aplicada no PostgreSQL com regeneração do Prisma Client.
  - Extração da lista de 12 categorias base para `backend/src/constants/categoriasPadrao.js` e atualização do `seed.js` criando o usuário demo (`demo@meufinanceiro.com` / `demo1234`, senha com hash `bcryptjs`) vinculado às categorias padrão.
  - Atualização de `backend/.env.example` e `backend/.env` com `JWT_SECRET` e `FRONTEND_URL=http://localhost:5173`.
  - *Commit:* `feat: modelar tabela de usuarios e relacionamentos no prisma`
* **✅ Parte 9.2 — API de Autenticação (Cadastro, Login, Logout, Me) (CONCLUÍDA):**
  - Configuração do `cookie-parser` e CORS com `credentials: true` e `origin: process.env.FRONTEND_URL || 'http://localhost:5173'` em `backend/src/server.js`.
  - Criação de `backend/src/middlewares/authMiddleware.js` validando o JWT do cookie `HttpOnly` (`token`) e injetando `req.usuarioId`.
  - Criação de `backend/src/controllers/authController.js` e `backend/src/routes/authRoutes.js` (`/api/auth/cadastro`, `/api/auth/login` com `express-rate-limit`, `/api/auth/logout`, `/api/auth/me`).
  - No cadastro, provisionamento automático das 12 categorias padrão via `prisma.$transaction`.
  - Bateria automatizada de testes validada nos 4 endpoints (cookies `HttpOnly`/`SameSite=Lax`, rate limit, CORS, e-mail duplicado `409` e criação/cascade de categorias).
  - *Commit:* `feat: implementar autenticacao jwt com cookies httponly e rate limiting`
* **✅ Parte 9.3 — Isolamento Multi-usuário nos Controllers (CONCLUÍDA):**
  - Aplicação do `authMiddleware` (`router.use(authMiddleware)`) em `categoriaRoutes.js`, `movimentacaoRoutes.js` e `dashboardRoutes.js`.
  - Atualização de `categoriaController.js`, `movimentacaoController.js` e `dashboardController.js` para filtrar e validar `usuarioId: req.usuarioId` em todas as operações (`GET`, `POST`, `PUT`, `DELETE`), inclusive impedindo vincular movimentações a categorias pertencentes a outro usuário.
  - Bateria automatizada de testes com dois usuários simultâneos comprovando bloqueio `401` sem cookie, isolamento total de listagens/resumo e bloqueio `404` em 7 cenários de ataque IDOR (preservando a trava referencial `400` do Requisito 3.4).
  - *Commit:* `feat: isolar categorias, movimentacoes e dashboard por usuario`
* **✅ Parte 9.4 — Telas de Login, Cadastro e Sessão no Frontend (CONCLUÍDA):**
  - Adição de `credentials: 'include'`, `authService` (`login`, `cadastro`, `logout`, `me`) e interceptor global `setOnUnauthorized` (`401`) em `frontend/src/services/api.js`.
  - Criação de `frontend/src/contexts/AuthContext.jsx` integrado ao `main.jsx` dentro do `ThemeProvider`.
  - Criação das telas responsivas e compatíveis com Modo Escuro `frontend/src/pages/LoginPage.jsx` (com botão de mostrar/ocultar senha e atalho de conta demo) e `frontend/src/pages/CadastroPage.jsx` (com confirmação de senha e aviso das 12 categorias padrão).
  - Atualização de `Header.jsx` exibindo o nome do usuário logado e botão **Sair**, além de limpeza segura de estados locais ao deslogar e redirecionamento automático para o Login se a sessão expirar (`401`).
  - Build validado via `npm run build` (2.443 módulos transformados, 0 erros).
  - *Commit:* `feat: criar telas de login, cadastro e gerenciamento de sessao`

---

### ✅ Etapa 10: Controle de Cartão de Crédito (CONCLUÍDA POR GUILHERME BURATTO)
* **Objetivo:** Gerenciar cartões, limites, compras parceladas e faturas mensais sem misturar com o saldo em conta.
* **✅ Parte 10.1 — Modelagem de Cartões e Compras Parceladas (CONCLUÍDA):**
  - Modelagem no `backend/prisma/schema.prisma` com 4 novas tabelas isoladas por `usuarioId`:
    - `CartaoCredito` (`cartoes_credito`): `nome`, `limite` (`Decimal(10,2)`), `diaFechamento`, `diaVencimento`, `cor`, `usuarioId`.
    - `CompraCartao` (`compras_cartao`): registro da compra à vista ou parcelada (`valorTotal`, `totalParcelas`, `dataCompra`), vinculada ao cartão e à `Categoria` (`onDelete: Restrict`).
    - `ParcelaCartao` (`parcelas_cartao`): cada parcela alocada em `mesFatura`/`anoFatura` com status `paga` e índices para consulta rápida de faturas e cálculo de limite disponível.
    - `FaturaCartao` (`faturas_cartao`): controle de pagamento mensal (`@@unique([cartaoId, ano, mes])`) com vínculo opcional `movimentacaoId` (`onDelete: SetNull`) para quando a fatura for paga.
  - Migração `20261207192609_add_cartoes_credito_parcelas_faturas` aplicada no PostgreSQL e Prisma Client regenerado.
  - Atualização do `backend/prisma/seed.js` provisionando um `Cartão Demo` (limite R$ 3.000,00, fechamento dia 5, vencimento dia 12) para o usuário demo.
  - *Commit:* `feat: modelar cartoes de credito e compras parceladas no prisma`
* **✅ Parte 10.2 — API de Cartões, Parcelamento e Faturas (CONCLUÍDA):**
  - Criação de `backend/src/controllers/cartaoController.js` e `backend/src/routes/cartaoRoutes.js` protegidos por `authMiddleware` e registrados em `/api/cartoes` no `server.js`.
  - Endpoints implementados com isolamento total por `usuarioId`:
    - CRUD de cartões (`GET`, `POST`, `PUT`, `DELETE /api/cartoes`) com cálculo em tempo real de `limiteUsado`, `limiteDisponivel`, `percentualUso` e bloqueio de exclusão se houver parcelas em aberto.
    - Compras à vista e parceladas (`GET`/`POST /api/cartoes/:id/compras`, `DELETE /api/cartoes/compras/:compraId`) com alocação automática pelo `diaFechamento`, divisão exata em centavos inteiros (sem erro de arredondamento) e validação de limite disponível e categoria `DESPESA`.
    - Faturas mensais (`GET /api/cartoes/:id/fatura?mes=&ano=`, `POST /api/cartoes/:id/fatura/pagar`, `POST /api/cartoes/:id/fatura/estornar`) gerando/estornando a `Movimentacao` na conta corrente e liberando o limite de forma atômica via `prisma.$transaction`.
  - Atualização da trava referencial em `categoriaController.js` impedindo exclusão de categorias vinculadas a compras no cartão (`HTTP 400`).
  - Bateria automatizada de 10 blocos de testes validada (fechamento, centavos, limite, saldo, pagamento/estorno, trava referencial e IDOR).
  - *Commit:* `feat: implementar api rest de cartoes de credito e faturas`
* **✅ Parte 10.3 — Interface de Cartões e Faturas no Frontend (CONCLUÍDA):**
  - Adição do `cartaoService` em `frontend/src/services/api.js` e da nova aba **Cartões** em `frontend/src/components/NavTabs.jsx`.
  - Criação de `CartaoModal.jsx` (cadastro/edição de cartões com limite, dia de fechamento/vencimento e paleta de cores), `CompraCartaoModal.jsx` (lançamento à vista/parcelado em até 48x com prévia em tempo real da parcela e filtro automático de categorias `DESPESA`) e `CartoesPage.jsx`.
  - Grade de cartões com barra de uso de limite dinâmica (verde / âmbar ≥ 75% / vermelho ≥ 90%), seletor de fatura `< Mês Ano >`, lista de parcelas da fatura, botões **Pagar Fatura** / **Estornar Pagamento** sincronizados com Dashboard e Movimentações via `ConfirmModal`, e histórico de compras com exclusão segura.
  - Suporte completo ao Modo Escuro e layout responsivo mobile em `frontend/src/index.css`.
  - Build validado via `npm run build` (2.446 módulos transformados em 522ms, 0 erros).
  - *Commit:* `feat: implementar aba e modais de controle de cartao de credito`

---

### ✅ Etapa 11: Evolução Analítica e Polimento Final (CONCLUÍDA POR GUILHERME BURATTO)
* **Objetivo:** Enriquecer a tomada de decisão financeira e garantir qualidade de entrega.
* **✅ Parte 11.1 — Gráfico de Evolução Mensal (Receitas × Despesas) (CONCLUÍDA):**
  - Criação do endpoint protegido `GET /api/dashboard/evolucao` (`dashboardController.js` e `dashboardRoutes.js`) retornando série cronológica contínua dos últimos `N` meses (padrão 6 meses) isolada por `usuarioId`, com totais mensais de receitas, despesas e saldo.
  - Integração via `dashboardService.obterEvolucao` em `api.js` e carregamento automático em `App.jsx`.
  - Renderização do gráfico comparativo de barras agrupadas (`BarChart` do Recharts) no `DashboardPage.jsx` com cores semânticas (`--success` e `--danger`), tooltip em BRL, adaptação automática ao Modo Escuro e layout responsivo mobile.
  - Endpoint testado via script automatizado e build do Vite validado (`551ms`, 0 erros).
  - *Commit:* `feat: adicionar grafico de evolucao mensal no dashboard`
* **✅ Parte 11.2 — Metas por Categoria e Exportação CSV (CONCLUÍDA):**
  - Adição do campo opcional `metaMensal` (`meta_mensal Decimal(10,2)`) no `model Categoria` e aplicação da migração `20261207200120_add_meta_mensal_categoria`.
  - Atualização de `categoriaController.js` (validação positiva para categorias `DESPESA`) e `dashboardController.js` (cálculo de `metasPorCategoria` com `gastoAtual`, `restante`, `percentual` e `status: ok | atencao | excedida`).
  - Atualização de `CategoriaModal.jsx`, `CategoriasPage.jsx` e `DashboardPage.jsx` exibindo badges de meta e cards com barra de progresso semântica (verde / âmbar ≥ 80% / vermelho > 100%).
  - Criação de `frontend/src/utils/exportCsv.js` (UTF-8 com BOM `\uFEFF` e separador `;` compatível com Excel PT-BR) e botão **Exportar CSV** em `MovimentacoesPage.jsx` respeitando os filtros ativos.
  - Teste automatizado de metas na API e build do Vite (`533ms`, 0 erros) aprovados.
  - *Commit:* `feat: implementar metas de gastos por categoria e exportacao csv`
* **✅ Parte 11.3 — Testes Integrados e Revisão Final (CONCLUÍDA):**
  - Execução da bateria integrada E2E completa da Versão 2.0 validando simultaneamente: bloqueio `401` nas 6 rotas protegidas, cadastro multi-usuário com 12 categorias automáticas, metas por categoria (`87.5%` atenção), compras parceladas no cartão sem alterar saldo antes do pagamento, pagamento da fatura liberando limite e refletindo no Dashboard e na Evolução de 6 meses, isolamento total contra IDOR (`404`) e trava referencial do Requisito 3.4 (`400`).
  - Validação do build final de produção do frontend (`npm run build`: 2.447 módulos em 539ms, 0 erros).
  - Revisão e atualização completa do `README.md` refletindo toda a Versão 2.0 (arquitetura, segurança, cartão de crédito, metas, evolução mensal, CSV e tabela completa de endpoints).
  - *Commit:* `docs: concluir testes e documentacao da parte 2`

---

## 4. Status Final da Parte 2 (Versão 2.0)

* ✅ **Etapa 7** (Refatoração Modular e UX Base) — Concluída por Jeferson (Jeff)
* ✅ **Etapa 8** (Modo Escuro com Persistência) — Concluída por Jeferson (Jeff)
* ✅ **Etapa 9** (Autenticação Segura JWT + Cookies HttpOnly + Multi-usuário) — Concluída por Guilherme Buratto
* ✅ **Etapa 10** (Cartão de Crédito, Parcelamento e Faturas Mensais) — Concluída por Guilherme Buratto
* ✅ **Etapa 11** (Evolução Mensal 6 Meses, Metas por Categoria, Exportação CSV e Testes Integrados) — Concluída por Guilherme Buratto
