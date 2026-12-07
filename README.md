# MeuFinanceiro - Sistema Web de Controle Financeiro Pessoal (v2.0)

![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16_Alpine-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_ORM-6.19-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3.10-22C55E?style=for-the-badge&logo=chartdotjs&logoColor=white)

Aplicação web full stack **multi-usuário**, moderna e responsiva voltada para o controle completo de finanças pessoais. Evoluída para a **Versão 2.0**, oferece autenticação segura com JWT em cookies `HttpOnly`, Modo Escuro persistente, controle completo de cartões de crédito com parcelamento e faturas mensais, metas de gastos por categoria, gráficos analíticos (Donut e Evolução de 6 meses) e exportação de extrato em CSV.

Projeto desenvolvido para a disciplina de **Laboratório de Programação** do curso de **Ciência da Computação** do **Centro Universitário Unifacvest** (Lages/SC).

---

## 👥 Equipe de Desenvolvimento

* **Guilherme Buratto Fernandes Walter** ([GitHub](https://github.com/guilhermeburatto))
* **Jeferson Gomes Martins (Jeff)** ([GitHub](https://github.com/jefersongmartins))

---

## ✨ Principais Funcionalidades (Versão 2.0)

### 1. 🔐 Autenticação Segura e Multi-usuário
* **Cadastro e Login:** Criação de conta com e-mail único, hash de senhas via `bcryptjs` e provisionamento atômico das 12 categorias padrão para cada novo usuário.
* **Sessão Segura com JWT em Cookie `HttpOnly`:** Token JWT armazenado em cookie `HttpOnly` (`SameSite: 'lax'`, `Secure` em produção), protegendo contra XSS e eliminando exposição em `localStorage`.
* **Proteção contra Força Bruta e IDOR:** `express-rate-limit` na rota de login (10 tentativas / 15 min) e isolamento estrito de todos os recursos por `usuarioId` no backend.
* **Gestão de Sessão no Frontend:** Identificação do usuário logado e botão **Sair** no cabeçalho, redirecionamento automático para o Login em respostas `401` e limpeza total de estados locais ao encerrar sessão.

### 2. 📊 Dashboard Analítico Completo
* **Seletor Rápido de Período:** Navegação `< Mês Ano >` e alternador `Todos os períodos` conectados diretamente à API.
* **Cards de Métricas:** Receitas, Despesas e Saldo Atual formatados em moeda brasileira (`R$`).
* **Gráfico Donut Interativo (Recharts):** Distribuição por categoria com cores hexadecimais do banco, tooltip em `R$` e `%`, e alternador **Despesas / Receitas**.
* **Gráfico de Evolução Mensal (Últimos 6 Meses):** Barras agrupadas comparando Receitas × Despesas mês a mês com linha do tempo contínua.
* **Metas de Gastos por Categoria:** Acompanhamento do teto mensal definido por categoria de despesa com semáforo visual (*Dentro da meta* em verde, *Atenção* ≥ 80% em âmbar e *Excedida* > 100% em vermelho).
* **Movimentações Recentes:** Extrato rápido das 5 últimas transações do período.

### 3. 💳 Controle de Cartão de Crédito, Parcelamento e Faturas
* **Gestão de Cartões:** Cadastro/edição de múltiplos cartões com limite total (`Decimal(10,2)`), dia de fechamento, dia de vencimento e cor personalizada.
* **Cálculo Realista de Limite:** Barra de uso de limite com semáforo visual, mostrando limite total, usado (parcelas em aberto) e disponível em tempo real.
* **Compras à Vista e Parceladas (1x a 48x):**
  * Cálculo automático do mês de fatura respeitando o **dia de fechamento** do cartão;
  * Divisão exata em centavos inteiros (zero erro de arredondamento);
  * Não mistura compras no crédito com o saldo líquido da conta corrente.
* **Faturas Mensais com Pagamento e Estorno:** Navegação `< Mês Ano >`, lista das parcelas do ciclo, botão **Pagar Fatura** (lança a despesa na conta corrente e libera o limite de forma atômica) e **Estornar Pagamento**.

### 4. 💸 Movimentações, Categorias e Exportação CSV
* **Movimentações:** Cadastro/edição com seletor inteligente de categorias compatíveis com o tipo, filtros combinados (tipo, categoria e intervalo `De`/`Até`) e **Exportação CSV** (UTF-8 com BOM e separador `;`, pronto para abrir direto no Excel em português).
* **Categorias:** Paleta de 12 cores + seletor livre, configuração opcional de **Meta Mensal** para despesas e **Trava de Integridade Referencial (Requisito 3.4)** impedindo exclusão (`HTTP 400`) se houver movimentações ou compras no cartão vinculadas.

### 5. 🌙 Modo Escuro, Responsividade e UX
* **Modo Claro / Modo Escuro:** Alternância fluida no cabeçalho (inclusive nas telas de Login/Cadastro) com persistência em `localStorage` e detecção de `prefers-color-scheme`.
* **Modais Customizados:** Substituição de `window.confirm` pelo `ConfirmModal`, exibição de erros dentro dos próprios modais e bloqueio de fechamento acidental por clique no backdrop.
* **Mobile-First e Acessibilidade:** Totalmente adaptado para smartphones, tablets e desktops com `:focus-visible` e micro-interações táteis.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia | Versão | Finalidade |
| :--- | :--- | :--- | :--- |
| **Backend** | Node.js | `24.x` (LTS) | Runtime JavaScript assíncrono (ES Modules nativo) |
| **Framework** | Express | `5.x` | Servidor HTTP e API RESTful |
| **Segurança** | bcryptjs, jsonwebtoken, cookie-parser, express-rate-limit | Estáveis | Hash de senhas, JWT em cookies `HttpOnly` e proteção contra força bruta |
| **ORM** | Prisma ORM | `6.19.x` | Modelagem relacional, migrações SQL versionadas e transações atômicas |
| **Database** | PostgreSQL | `16 Alpine` | Banco relacional ACID com precisão contábil `Decimal(10,2)` |
| **Container** | Docker & Docker Compose | `2.x+` | Provisionamento isolado do PostgreSQL na porta `5433` |
| **Frontend** | React | `19.3.x` | Interface SPA modularizada em componentes, páginas e contextos |
| **Bundler** | Vite | `8.3.x` | Build ultrarrápida e Hot Module Replacement (HMR) |
| **Gráficos** | Recharts | `3.10.x` | Gráficos vetoriais SVG (Donut e Barras de Evolução 6 meses) |
| **Ícones** | Lucide React | `1.69.x` | Ícones vetoriais consistentes |
| **Estilos** | CSS3 Moderno | Padrão W3C | Design System com CSS Variables (`[data-theme="dark"]`), Grid e Flexbox |

---

## 📂 Estrutura do Repositório

```text
MeuFinanceiro/
├── backend/                          # API RESTful Multi-usuário (Node.js + Express + Prisma)
│   ├── prisma/
│   │   ├── migrations/               # Histórico versionado de migrações SQL
│   │   ├── schema.prisma             # Models: Usuario, Categoria, Movimentacao, CartaoCredito, CompraCartao, ParcelaCartao, FaturaCartao
│   │   └── seed.js                   # Seed com Usuário Demo, 12 categorias e Cartão Demo
│   ├── src/
│   │   ├── constants/                # CATEGORIAS_PADRAO reutilizadas no seed e cadastro
│   │   ├── controllers/              # auth, categoria, movimentacao, dashboard, cartao
│   │   ├── lib/                      # Singleton do Prisma Client
│   │   ├── middlewares/              # authMiddleware (validação JWT via cookie HttpOnly)
│   │   ├── routes/                   # auth, categoria, movimentacao, dashboard, cartao
│   │   └── server.js                 # Entrada da API (CORS com credentials + cookie-parser)
│   ├── .env.example                  # Template: PORT, DATABASE_URL, JWT_SECRET, FRONTEND_URL
│   └── package.json
├── frontend/                         # Interface Web SPA Modularizada (React 19 + Vite)
│   ├── src/
│   │   ├── components/               # Header, NavTabs, FeedbackAlert, ConfirmModal, CategoriaModal, MovimentacaoModal, CartaoModal, CompraCartaoModal
│   │   ├── contexts/                 # ThemeContext (Dark Mode) e AuthContext (Sessão)
│   │   ├── pages/                    # LoginPage, CadastroPage, DashboardPage, MovimentacoesPage, CartoesPage, CategoriasPage
│   │   ├── services/                 # api.js (Fetch API com credentials: 'include')
│   │   ├── utils/                    # formatters.js e exportCsv.js
│   │   ├── App.jsx                   # Orquestração da aplicação autenticada
│   │   ├── index.css                 # Design System, tema escuro e responsividade mobile
│   │   └── main.jsx                  # Entry point com ThemeProvider e AuthProvider
│   ├── .env.example
│   └── package.json
├── docs/                             # Documentação técnica, prints Kanban e roteiro presencial
│   ├── kanban-prints/
│   ├── arquitetura.md
│   └── roteiro_apresentacao.md
├── docker-compose.yml                # PostgreSQL 16 Alpine mapeado na porta 5433
├── DOCUMENTACAO_IA.md                # Registro completo de uso de IA — Parte 1 (v1.0)
├── DOCUMENTACAO_IA_PARTE_2.md        # Registro completo de uso de IA — Parte 2 (v2.0)
├── PLANO_DE_DESENVOLVIMENTO.md       # Roadmap e entregas — Parte 1 (Etapas 0 a 6)
├── PLANO_DE_DESENVOLVIMENTO_PARTE_2.md # Roadmap e entregas — Parte 2 (Etapas 7 a 11)
└── README.md
```

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
* [Node.js](https://nodejs.org/) versão 24.x (mínimo 22.x);
* [Docker Desktop](https://www.docker.com/) ativo com Docker Compose;
* [Git](https://git-scm.com/).

### Passo 1: Clonar o Repositório e Subir o PostgreSQL (Docker)
```bash
git clone https://github.com/guilhermeburatto/MeuFinanceiro.git
cd MeuFinanceiro
docker compose up -d
```
> O container `meufinanceiro_postgres` sobe isolado na porta **`5433`** (`5433:5432`) para evitar conflitos com serviços PostgreSQL locais na porta 5432.

### Passo 2: Configurar e Iniciar o Backend
```bash
cd backend
npm install
cp .env.example .env
npx prisma migrate dev
npm run seed
npm run dev
```
> O arquivo `backend/.env` utiliza `PORT=3000`, `DATABASE_URL` na porta `5433`, `JWT_SECRET` e `FRONTEND_URL="http://localhost:5173"`.
>
> **Credenciais da Conta Demo criada pelo seed:**
> * **E-mail:** `demo@meufinanceiro.com`
> * **Senha:** `demo1234`

### Passo 3: Configurar e Iniciar o Frontend (em novo terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Acesse **`http://localhost:5173`** no navegador. Você pode entrar clicando em **"Usar conta demo"** ou cadastrar sua própria conta gratuita!

---

## 📡 Endpoints da API REST

Todas as rotas financeiras (`/categorias`, `/movimentacoes`, `/dashboard`, `/cartoes`) exigem autenticação via cookie `HttpOnly` (`authMiddleware`) e filtram estritamente por `req.usuarioId`.

| Grupo | Método | Endpoint | Descrição |
| :--- | :--- | :--- | :--- |
| **Saúde** | `GET` | `/api/status` | Verifica saúde operacional do servidor |
| **Auth** | `POST` | `/api/auth/cadastro` | Cria conta + 12 categorias padrão e grava cookie JWT |
| **Auth** | `POST` | `/api/auth/login` | Autentica usuário (com `express-rate-limit`) e grava cookie JWT |
| **Auth** | `POST` | `/api/auth/logout` | Encerra sessão limpando o cookie JWT |
| **Auth** | `GET` | `/api/auth/me` | Retorna dados públicos do usuário autenticado |
| **Categorias** | `GET/POST/PUT/DELETE` | `/api/categorias` (`/:id`) | CRUD com suporte a `metaMensal` e trava referencial (`400`) |
| **Movimentações** | `GET/POST/PUT/DELETE` | `/api/movimentacoes` (`/:id`) | CRUD com filtros de tipo, categoria e datas |
| **Dashboard** | `GET` | `/api/dashboard/resumo` | Totais, saldo, gráfico por categoria, metas e recentes |
| **Dashboard** | `GET` | `/api/dashboard/evolucao` | Série histórica mensal (Receitas × Despesas × Saldo) |
| **Cartões** | `GET/POST/PUT/DELETE` | `/api/cartoes` (`/:id`) | CRUD de cartões com cálculo em tempo real de limite usado/disponível |
| **Cartões** | `GET/POST` | `/api/cartoes/:id/compras` | Histórico e lançamento de compras à vista ou parceladas (1x–48x) |
| **Cartões** | `DELETE` | `/api/cartoes/compras/:compraId` | Exclusão de compra em aberto restaurando o limite |
| **Faturas** | `GET` | `/api/cartoes/:id/fatura` | Consulta fatura mensal (`?mes=&ano=`) e suas parcelas |
| **Faturas** | `POST` | `/api/cartoes/:id/fatura/pagar` | Paga fatura, gera `Movimentacao` na conta e libera limite |
| **Faturas** | `POST` | `/api/cartoes/:id/fatura/estornar` | Estorna pagamento da fatura e desfaz a movimentação |

---

## 🧠 Governança e Engenharia Assistida por IA

* **Histórico Completo de IA:** Parte 1 em [DOCUMENTACAO_IA.md](DOCUMENTACAO_IA.md) e Parte 2 em [DOCUMENTACAO_IA_PARTE_2.md](DOCUMENTACAO_IA_PARTE_2.md).
* **Roadmap de Entregas:** Parte 1 em [PLANO_DE_DESENVOLVIMENTO.md](PLANO_DE_DESENVOLVIMENTO.md) e Parte 2 em [PLANO_DE_DESENVOLVIMENTO_PARTE_2.md](PLANO_DE_DESENVOLVIMENTO_PARTE_2.md).
* **Semantic Commits:** Todo o histórico do repositório segue o padrão `tipo: descrição em português` (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).

---

## 📄 Licença e Uso Acadêmico

Projeto desenvolvido para fins pedagógicos e de avaliação na disciplina de **Laboratório de Programação** (Ciência da Computação - Unifacvest). Autores: **Guilherme Buratto Fernandes Walter** e **Jeferson Gomes Martins**.
