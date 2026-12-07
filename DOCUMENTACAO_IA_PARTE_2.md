# Documentação do Uso de Inteligência Artificial - Parte 2

Este documento dá continuidade ao registro de interações com agentes de IA para a **Parte 2 (Evolução do Sistema)** do projeto **MeuFinanceiro**, mantendo o padrão de governança técnica adotado na Etapa 1.0: registro de requisitos, prompts exatos, análises críticas e decisões de engenharia.

---

## 1. Levantamento de Ideias, Análise Neutra e Arquitetura da Parte 2

* **Data:** 07/12/2026
* **Etapa:** Planejamento Inicial da Parte 2

### 1.1. Problema / Requisito Trabalhado
Avaliação técnica do estado atual do sistema após a entrega da versão 1.0 (`7dbcaf4`) e definição do escopo de evolução para uma aplicação multi-usuário completa, contemplando autenticação segura, controle de cartão de crédito, modo escuro e melhorias de experiência do usuário (UX).

### 1.2. Texto Exato dos Prompts Utilizados
```text
Perfeito, agora iremos partir para uma parte 2 desse Projeto, queremos evoluir ele para algo maior e mais concreto:

Dentre nossa principais ideias estão:

-  O Login para cada cada usuário, para o mesmo poder salvar suas alterações;
- Registrar compras e controle no Cartão de crédito;
- Modo escuro do site;

Além de outras possiveis mudanças. Também quero que você faça uma analise neutra até o momento sobre oq podemos fazer para melhorar a experência do site e de suas próprias sugestões, porém, NÃO FAÇA nenhuma alteração no site ou na documentação, estamos fazendo apenas um levantamente de ideias iniciais aqui.
```

### 1.3. Refinamentos e Ações Executadas
1. **Diagnóstico Técnico do Estado Atual (Somente Leitura):**
   - Identificado que [`frontend/src/App.jsx`](frontend/src/App.jsx) concentra 1.346 linhas em um único componente, exigindo modularização prévia antes da inclusão de novas telas.
   - Identificado que o endpoint `GET /api/dashboard/resumo` já suporta filtro por período (`dataInicio` e `dataFim`), porém a interface do Dashboard ainda não expõe seletor de mês/ano.
   - Identificado o uso de `window.confirm()` para exclusões e ausência de exibição de erros dentro dos modais.
2. **Mapeamento de Sugestões de Melhoria (UX e Produto):**
   - Seletor rápido de mês/ano no Dashboard e Movimentações.
   - Gráfico de evolução mensal (Receitas × Despesas) nos últimos 6 meses.
   - Orçamento/metas de gastos por categoria e exportação de extrato em CSV.
   - Substituição de `window.confirm()` por modal customizado compatível com o Modo Escuro.

### 1.4. Decisões de Engenharia
* **Refatoração Antes da Expansão:** Modularizar o `App.jsx` na Etapa 7 reduz drasticamente o risco de regressões ao implementar Login e Cartão de Crédito.
* **Separação entre Fluxo de Caixa e Fatura de Cartão:** Definir desde o planejamento que compras no cartão de crédito não devem distorcer o saldo líquido imediato da conta corrente.

---

## 2. Definição da Arquitetura de Autenticação e Segurança

* **Data:** 07/12/2026
* **Etapa:** Planejamento de Segurança (Etapa 9)

### 2.1. Problema / Requisito Trabalhado
Definição do modelo técnico de autenticação, gerenciamento de sessão e isolamento de dados por usuário para suportar múltiplas contas independentes no **MeuFinanceiro**.

### 2.2. Texto Exato dos Prompts Utilizados
```text
Certo, então parao login iremos se basear nessa montagem:
[Imagem anexada com tabela de recomendações: Prisma com relacionamentos e chaves estrangeiras, bcrypt ou Argon2id, JWT, Cookie HttpOnly/Secure/SameSite, Middleware de autenticação, Verificação de usuarioId em todas as operações, Validação de credenciais e rate limiting, Validação de dados e e-mail único, HTTPS e variáveis de ambiente para segredos]
```

### 2.3. Refinamentos e Ações Executadas
1. **Mapeamento da Stack de Autenticação:**
   - **Banco:** `model Usuario` no `schema.prisma` com `@unique` no e-mail e chave estrangeira `usuarioId` em `Categoria`, `Movimentacao` e futuros `CartaoCredito`.
   - **Criptografia:** `bcryptjs` para hash de senhas.
   - **Sessão:** JWT armazenado em Cookie `HttpOnly` e `SameSite`, com flag `Secure` condicional (`process.env.NODE_ENV === 'production'`) para permitir testes em `http://localhost` sem bloqueio do navegador.
   - **Proteção contra Força Bruta e IDOR:** `express-rate-limit` na rota de login e filtro obrigatório por `req.usuarioId` em todos os controllers.
2. **Ajuste de CORS e Fetch:**
   - Documentada a necessidade de `credentials: true` no CORS do Express (com `origin` explícita) e `credentials: 'include'` no `fetch` em `frontend/src/services/api.js`.

### 2.4. Decisões de Engenharia
* **Cookie `HttpOnly` em vez de `localStorage` para JWT:** Protege o token contra ataques XSS, pois o JavaScript do navegador não consegue ler o cookie diretamente.
* **Categorias Padrão por Usuário:** Ao criar uma nova conta, o backend deverá provisionar as 12 categorias iniciais automaticamente via transação Prisma, garantindo experiência imediata ao novo usuário.

---

## 3. Estruturação do Plano de Desenvolvimento e Documentação da Parte 2

* **Data:** 07/12/2026
* **Etapa:** Documentação e Planejamento Formal

### 3.1. Problema / Requisito Trabalhado
Criação dos documentos oficiais de planejamento (`PLANO_DE_DESENVOLVIMENTO_PARTE_2.md`) e registro de IA (`DOCUMENTACAO_IA_PARTE_2.md`) com divisão clara em etapas, sub-tarefas concretas e padrão de Semantic Commits.

### 3.2. Texto Exato dos Prompts Utilizados
```text
Certo, monte uma "documentação_IA PARTE 2" e "plano de Desenvolvimento PARTE 2" em MeuFinanceiro-main para podermos estruturar melhor essas alterações que iremos realizar e qual plano deve ser seguido. 

Siga o formato das documentações anteriores com:

Commit's dividos em partes bem descritos;
Registros dos prompts;
Descrição das tarefas realizadas;
```

### 3.3. Refinamentos e Ações Executadas
1. Criação de `PLANO_DE_DESENVOLVIMENTO_PARTE_2.md` estruturando as **Etapas 7 a 11** em partes concretas, cada uma com seu commit semântico sugerido.
2. Criação de `DOCUMENTACAO_IA_PARTE_2.md` registrando os prompts, análises e decisões iniciais da Parte 2.

### 3.4. Decisões de Engenharia
* **Separação em Novos Documentos (`_PARTE_2.md`):** Preserva intacto o histórico acadêmico da Versão 1.0 (`DOCUMENTACAO_IA.md` e `PLANO_DE_DESENVOLVIMENTO.md`) enquanto organiza a nova fase de evolução do produto.

---

## 4. Etapa 7 - Parte 7.1: Modularização do Frontend

* **Data:** 07/12/2026
* **Etapa:** Etapa 7 - Parte 7.1 (Executada por Jeferson / Jeff)

### 4.1. Problema / Requisito Trabalhado
O arquivo `frontend/src/App.jsx` acumulava 1.346 linhas misturando utilitários de formatação, cabeçalho, navegação, todas as 3 abas e os modais de formulário, dificultando a manutenção e a adição de novas funcionalidades da Parte 2 (Modo Escuro, Login e Cartões).

### 4.2. Texto Exato dos Prompts Utilizados
```text
Perfeito, vamos iniciar a parte 7.1
```

### 4.3. Refinamentos e Ações Executadas
1. **Criação da Camada de Utilitários (`frontend/src/utils/formatters.js`):**
   - Extração de `PALETA_CORES`, `formatarMoeda` e `formatarData`.
2. **Criação da Camada de Componentes (`frontend/src/components/`):**
   - `Header.jsx`: cabeçalho com logo e indicador de status do backend.
   - `NavTabs.jsx`: navegação entre abas com contadores dinâmicos.
   - `FeedbackAlert.jsx`: banner reutilizável de sucesso e erro.
   - `CategoriaModal.jsx` e `MovimentacaoModal.jsx`: formulários modais isolados.
3. **Criação da Camada de Páginas (`frontend/src/pages/`):**
   - `DashboardPage.jsx`, `MovimentacoesPage.jsx` e `CategoriasPage.jsx`.
4. **Reestruturação do `App.jsx`:**
   - Reduzido para orquestração de estado, chamadas à API e renderização limpa dos componentes.
5. **Validação de Build:** `npm.cmd run build` executado com sucesso (2.438 módulos transformados em 909ms, 0 erros).

### 4.4. Decisões de Engenharia
* **Separação entre `pages/`, `components/` e `utils/`:** Prepara o projeto de forma limpa para receber `contexts/` (`ThemeContext`, `AuthContext`) e novas páginas (`LoginPage`, `CartoesPage`) nas próximas etapas sem inflar o `App.jsx`.

---

## 5. Etapa 7 - Parte 7.2: Modal de Confirmação Customizado e Alertas Internos

* **Data:** 07/12/2026
* **Etapa:** Etapa 7 - Parte 7.2 (Executada por Jeferson / Jeff)

### 5.1. Problema / Requisito Trabalhado
As ações de exclusão ainda dependiam de `window.confirm()`, que bloqueia a thread do navegador e não segue o visual do sistema (especialmente para o futuro Modo Escuro). Além disso, erros ao salvar dentro dos modais eram exibidos atrás do overlay, dificultando a visualização imediata pelo usuário.

### 5.2. Texto Exato dos Prompts Utilizados
```text
Ok, passamos para etapa 7.2
```

### 5.3. Refinamentos e Ações Executadas
1. **Criação de `frontend/src/components/ConfirmModal.jsx`:**
   - Modal estilizado com ícone de alerta, título, mensagem descritiva, botão Cancelar e botão de confirmação (`btn-danger`) com estado de carregamento.
2. **Substituição de `window.confirm()` em `App.jsx`:**
   - `handleExcluirCategoria` e `handleExcluirMovimentacao` agora acionam o `ConfirmModal`.
3. **Alertas Internos nos Modais:**
   - Adição dos estados `erroModalCategoria` e `erroModalMovimentacao` no `App.jsx`, renderizando `FeedbackAlert` dentro de `CategoriaModal.jsx` e `MovimentacaoModal.jsx`.
   - Ajuste de margem em `.modal-body .feedback-alert` no `index.css`.
4. **Validação de Build:** `npm.cmd run build` executado com sucesso (2.439 módulos transformados em 590ms, 0 erros).

### 5.4. Decisões de Engenharia
* **Feedback Contextual Dentro do Modal:** Exibir o erro no topo de `.modal-body` garante que o usuário veja imediatamente o motivo da falha (ex: campo inválido ou erro da API) sem precisar fechar o formulário.

---

## 6. Etapa 7 - Parte 7.3: Seletor Rápido de Mês e Ano no Dashboard

* **Data:** 07/12/2026
* **Etapa:** Etapa 7 - Parte 7.3 (Executada por Jeferson / Jeff)

### 6.1. Problema / Requisito Trabalhado
O backend (`GET /api/dashboard/resumo`) já aceitava `dataInicio` e `dataFim`, mas o Dashboard no frontend sempre consultava o resumo acumulado geral, sem permitir visualizar facilmente o balanço de um mês específico.

### 6.2. Texto Exato dos Prompts Utilizados
```text
perfeito, podemos seguir para a parte 7.3
```

### 6.3. Refinamentos e Ações Executadas
1. **Utilitários de Data (`frontend/src/utils/formatters.js`):**
   - Adição de `formatarMesAno(ano, mes)` e `obterIntervaloMes(ano, mes)` calculando dinamicamente o primeiro e o último dia de cada mês no formato `YYYY-MM-DD`.
2. **Estado e Navegação de Período (`frontend/src/App.jsx` e `DashboardPage.jsx`):**
   - Estado `periodoDashboard` com suporte a navegação mês a mês (`< Mês Ano >`) e alternância para visualização consolidada (`Todos os períodos`).
   - Recarga automática do resumo do Dashboard via `dashboardService.obterResumo(params)` ao mudar o período.
3. **Estilização Responsiva (`frontend/src/index.css`):**
   - Regras `.period-actions`, `.period-selector`, `.period-nav-btn`, `.period-current-label` e `.period-all-btn` com adaptação para telas menores (`max-width: 640px`).
4. **Validação de Build:** `npm.cmd run build` executado com sucesso (2.439 módulos transformados em 634ms, 0 erros).

### 6.4. Decisões de Engenharia
* **Cálculo Exato do Último Dia do Mês:** `new Date(ano, mes + 1, 0).getDate()` evita erros em meses de 28, 29 (ano bissexto), 30 ou 31 dias ao enviar `dataFim` para a API.
* **Alternância entre Mês Atual e Visão Geral:** Permite ao usuário acompanhar o mês corrente por padrão e, com um clique, alternar para o consolidado geral ou navegar para meses anteriores.

---

## 7. Etapa 8 - Parte 8.1: Tokens de Tema e Conversão de Cores Fixas

* **Data:** 07/12/2026
* **Etapa:** Etapa 8 - Parte 8.1 (Executada por Jeferson / Jeff)

### 7.1. Problema / Requisito Trabalhado
Embora `frontend/src/index.css` já utilizasse `:root`, ainda existiam cores hexadecimais e `rgba` fixas em alertas, hovers, backdrop de modais, barra de rolagem, card de backend offline (`App.jsx`) e tooltip do Recharts (`DashboardPage.jsx`), o que causaria problemas de contraste no Modo Escuro.

### 7.2. Texto Exato dos Prompts Utilizados
```text
Certo, iremos para a parte 8.1 agora.
```

### 7.3. Refinamentos e Ações Executadas
1. **Criação do Bloco `[data-theme="dark"]` em `frontend/src/index.css`:**
   - Paleta escura baseada em tons Slate (`#0f172a`, `#1e293b`, `#334155`) com destaque Esmeralda (`#10b981`) e `color-scheme: dark` para controles nativos do navegador.
2. **Conversão de Cores Fixas para Variáveis CSS:**
   - Adição de tokens `--bg-hover`, `--success-border`, `--success-text`, `--danger-border`, `--danger-text`, `--modal-backdrop`, `--offline-card-bg` e `--scrollbar-thumb`.
   - Atualização de `App.jsx` (card offline) e `DashboardPage.jsx` (`<Tooltip>` do Recharts) para consumir as variáveis CSS.
3. **Validação de Build:** `npm.cmd run build` executado com sucesso (2.439 módulos transformados em 614ms, 0 erros).

### 7.4. Decisões de Engenharia
* **`color-scheme: dark` no Seletor de Tema:** Permite que inputs nativos (`type="date"`, `<select>`) adaptem automaticamente seus popups e ícones ao modo escuro sem hacks complexos.

---

## 8. Etapa 8 - Parte 8.2: Alternador de Tema e Persistência (Modo Escuro)

* **Data:** 07/12/2026
* **Etapa:** Etapa 8 - Parte 8.2 (Executada por Jeferson / Jeff)

### 8.1. Problema / Requisito Trabalhado
Conectar os tokens de tema escuro definidos na Parte 8.1 a um controle visual acessível no cabeçalho da aplicação, permitindo ao usuário alternar entre Modo Claro e Modo Escuro com persistência automática entre sessões.

### 8.2. Texto Exato dos Prompts Utilizados
```text
Acredito que esse botão pode ocupar o seguinte espaço no site, dito isso, vamos para a parte 8.2
```
*(Imagem anexada indicando a área do cabeçalho logo à direita da marca MeuFinanceiro)*

### 8.3. Refinamentos e Ações Executadas
1. **Criação de `frontend/src/contexts/ThemeContext.jsx`:**
   - Leitura inicial de `localStorage` (`meufinanceiro-theme`) com fallback automático para `window.matchMedia('(prefers-color-scheme: dark)')`.
   - Aplicação do atributo `data-theme` em `document.documentElement` e gravação contínua no `localStorage`.
2. **Integração em `frontend/src/main.jsx` e `Header.jsx`:**
   - Envolvimento da aplicação com `<ThemeProvider>`.
   - Inclusão de `.header-left` agrupando a marca e o botão `.theme-toggle-btn` com ícones `Sun` / `Moon` da `lucide-react`.
3. **Estilização Responsiva (`frontend/src/index.css`):**
   - Estilos para `.header-left` e `.theme-toggle-btn` com transição suave e alinhamento ajustado no mobile (`max-width: 640px`).
4. **Validação de Build:** `npm.cmd run build` executado com sucesso (2.440 módulos transformados em 611ms, 0 erros).

### 8.4. Decisões de Engenharia
* **Posicionamento no Cabeçalho Esquerdo (`.header-left`):** Atende à preferência visual definida pelo usuário, mantendo o botão sempre acessível sem competir com o badge de status do backend nem com as abas de navegação.

---

## 9. Transição de Responsabilidade - Planejamento da Etapa 9 para Guilherme Buratto

* **Data:** 07/12/2026
* **Etapa:** Planejamento e Designação da Etapa 9 (Guilherme Buratto)

### 9.1. Problema / Requisito Trabalhado
Com a conclusão das Etapas 7 (modularização, modal de confirmação e seletor de mês/ano no Dashboard) e 8 (Modo Escuro completo e persistente) por Jeferson (Jeff), formalizou-se a transição da próxima etapa (**Etapa 9: Autenticação Segura e Multi-usuário**) para continuidade por **Guilherme Buratto**.

### 9.2. Texto Exato dos Prompts Utilizados
```text
Perfeito, agora informe da documentação oq o Guilherme deve fazer na parte 9 (Ele dara continuidade nessa parte)
```

### 9.3. Refinamentos e Ações Executadas
1. **Detalhamento Técnico da Etapa 9 no `PLANO_DE_DESENVOLVIMENTO_PARTE_2.md`:**
   - Inclusão dos comandos de sincronização (`git pull origin main`) e instalação das dependências (`bcryptjs`, `jsonwebtoken`, `cookie-parser`, `express-rate-limit`).
   - Especificação detalhada das **Partes 9.1 a 9.4**, incluindo cuidados com cookies `HttpOnly`/`Secure` em ambiente local, configuração de CORS com `credentials: true`, provisionamento de categorias padrão por usuário no cadastro e proteção contra acesso cruzado (IDOR) via `req.usuarioId`.
2. **Definição dos Semantic Commits:** Registro do padrão de commit esperado para cada sub-etapa da Etapa 9.

### 9.4. Decisões de Engenharia
* **Alternância Estruturada em Dupla:** Manter o detalhamento completo no `PLANO_DE_DESENVOLVIMENTO_PARTE_2.md` permite que o Guilherme retome o projeto exatamente do commit `94232a7` com total clareza sobre os requisitos de segurança e compatibilidade com o frontend já modularizado.







---

## 10. Etapa 9 - Parte 9.1: Modelagem de Usuário, Relacionamentos e Migração no Prisma

* **Data:** 07/12/2026
* **Etapa:** Etapa 9 - Parte 9.1 (Executada por Guilherme Buratto)

### 10.1. Problema / Requisito Trabalhado
Evoluir a modelagem relacional do banco de dados PostgreSQL para suportar múltiplas contas independentes (multi-usuário), criando a entidade `Usuario` com senha criptografada (`senhaHash`) e e-mail único (`@unique`), e vinculando obrigatoriamente todas as categorias e movimentações a um `usuarioId` via chaves estrangeiras.

### 10.2. Texto Exato dos Prompts Utilizados
```text
oioi, tudo bem? agora temos a segunda parte do trabalho pra fazer e o jeferson já fez o escopo, você pode, por favor, ver os arquivos que subiram pro github hoje e ver o que precisa ser feito? antes de começarmos qualquer coisa.
```

```text
sim!
```
*(Inspeção inicial dos commits da Parte 2 enviados por Jeferson e autorização para sincronizar o repositório e iniciar a Parte 9.1)*

### 10.3. Refinamentos e Ações Executadas
1. **Sincronização e Dependências de Segurança:**
   - Sincronização da branch `main` via `git pull origin main` (commit `c110654`).
   - Instalação no backend dos pacotes `bcryptjs`, `jsonwebtoken`, `cookie-parser` e `express-rate-limit`.
2. **Modelagem Relacional em `backend/prisma/schema.prisma`:**
   - Adição do `model Usuario` (`id`, `nome`, `email @unique`, `senhaHash @map("senha_hash")`, `criadoEm @map("criado_em")`) mapeado para a tabela `usuarios`.
   - Adição da coluna obrigatória `usuarioId` (`@map("usuario_id")`) com chave estrangeira (`onDelete: Cascade`) em `Categoria` e `Movimentacao`, preservando `onDelete: Restrict` entre `Movimentacao` e `Categoria` (Requisito 3.4).
   - Criação de índices (`@@index([usuarioId])` e `@@index([categoriaId])`) para acelerar futuras consultas isoladas por usuário.
3. **Extração de Categorias Padrão e Atualização do `seed.js`:**
   - Criação do módulo compartilhado `backend/src/constants/categoriasPadrao.js` contendo as 12 categorias iniciais, permitindo reutilização direta no `seed.js` e, na Parte 9.2, no cadastro de novos usuários.
   - Atualização de `backend/prisma/seed.js` com criação idempotente (`upsert`) do usuário demo (`demo@meufinanceiro.com` / `demo1234`, senha armazenada exclusivamente em hash `bcryptjs` com custo 10) e vinculação das 12 categorias padrão.
4. **Variáveis de Ambiente e Migração:**
   - Inclusão de `JWT_SECRET` e `FRONTEND_URL="http://localhost:5173"` em `backend/.env.example` e `backend/.env` (protegido pelo `.gitignore`).
   - Limpeza controlada dos registros de teste antigos (`TRUNCATE TABLE movimentacoes, categorias RESTART IDENTITY CASCADE;`) para aplicação limpa da migração `20261207185309_add_usuarios_relacionamentos` via `npx prisma migrate dev`.
   - Execução e validação do `npm run seed` confirmando criação do usuário demo com hash `$2b$10$...` e 12 categorias vinculadas no PostgreSQL.

### 10.4. Decisões de Engenharia
* **Chaves Estrangeiras com `onDelete: Cascade` para Usuário e `Restrict` para Categoria:** Se uma conta de usuário for removida, seus dados financeiros são eliminados em cascata sem deixar registros órfãos; ao mesmo tempo, mantém-se a proteção que impede excluir categorias com movimentações vinculadas.
* **Reutilização de `CATEGORIAS_PADRAO` em Módulo Dedicado:** Evita duplicação da lista de 12 categorias entre o script de seed e o futuro endpoint `POST /api/auth/cadastro` (Parte 9.2).
* **Índices em `usuario_id`:** Como todas as queries da aplicação passarão a filtrar por `usuarioId`, indexar essa coluna garante boa performance desde o início no PostgreSQL.

---

## 11. Etapa 9 - Parte 9.2: API de Autenticação com JWT, Cookies HttpOnly e Rate Limiting

* **Data:** 07/12/2026
* **Etapa:** Etapa 9 - Parte 9.2 (Executada por Guilherme Buratto)

### 11.1. Problema / Requisito Trabalhado
Implementar o fluxo completo de autenticação e gerenciamento de sessão no backend (cadastro, login, logout e consulta da sessão atual `/api/auth/me`), garantindo armazenamento seguro do token JWT em cookie `HttpOnly`, proteção contra força bruta via `express-rate-limit`, configuração de CORS com suporte a credenciais e criação automática das 12 categorias padrão para cada nova conta registrada.

### 11.2. Texto Exato dos Prompts Utilizados
```text
sim
```
*(Autorização do estudante para avançar para a Parte 9.2)*

### 11.3. Refinamentos e Ações Executadas
1. **Criação do Middleware de Autenticação (`backend/src/middlewares/authMiddleware.js`):**
   - Leitura do cookie `token` via `req.cookies`, validação da assinatura com `jwt.verify(token, process.env.JWT_SECRET)` e injeção de `req.usuarioId`.
   - Limpeza automática do cookie inválido/expirado e retorno de `HTTP 401` padronizado.
   - Centralização das opções do cookie (`httpOnly: true`, `sameSite: 'lax'`, `secure: process.env.NODE_ENV === 'production'`, `maxAge: 7 dias`, `path: '/'`).
2. **Criação do Controller (`backend/src/controllers/authController.js`):**
   - `cadastro`: validações de nome, e-mail normalizado (`trim().toLowerCase()`) e senha mínima de 6 caracteres; verificação de unicidade (`409 Conflict`); hash com `bcryptjs` (custo 10); criação do usuário + 12 categorias padrão de `CATEGORIAS_PADRAO` em `prisma.$transaction`; emissão do cookie JWT.
   - `login`: comparação de hash com `bcrypt.compare`, resposta genérica `401` (`"E-mail ou senha inválidos."`) evitando enumeração de contas, emissão do cookie JWT sem nunca expor `senhaHash`.
   - `logout`: remoção segura do cookie `token` via `res.clearCookie`.
   - `me`: consulta dos dados públicos do usuário autenticado via `req.usuarioId`.
3. **Criação das Rotas e Rate Limiting (`backend/src/routes/authRoutes.js`):**
   - Aplicação de `express-rate-limit` na rota `POST /api/auth/login` (limite de 10 tentativas por IP a cada 15 minutos, retornando cabeçalhos `RateLimit-*`).
4. **Atualização do Servidor (`backend/src/server.js`):**
   - Adição do middleware `cookie-parser`, configuração explícita de CORS (`origin: FRONTEND_URL`, `credentials: true`) e montagem de `/api/auth`.
5. **Validação Automatizada:**
   - Execução de bateria de testes ponta a ponta nos 4 endpoints confirmando: `401` sem cookie, `401` + `RateLimit-Limit` + `Access-Control-Allow-Credentials: true` no login inválido, `200` + `Set-Cookie: token=...; HttpOnly; SameSite=Lax` no login demo, `200` em `/api/auth/me`, `201` + 12 categorias criadas no cadastro, `409` em e-mail duplicado e limpeza do cookie no logout.

### 11.4. Decisões de Engenharia
* **Mensagem Genérica de Erro no Login (`401`):** Informar apenas `"E-mail ou senha inválidos."` impede que invasores descubram quais endereços de e-mail estão cadastrados na base (prevenção contra enumeração de usuários).
* **Transação Atômica no Cadastro (`prisma.$transaction`):** Garante que nunca exista um usuário cadastrado sem suas 12 categorias iniciais caso ocorra falha intermediária no banco.
* **Cookie `Secure` Condicional ao Ambiente:** Mantém `secure: true` obrigatório em produção (HTTPS) enquanto permite testes fluídos em `http://localhost` durante o desenvolvimento.

---

## 12. Etapa 9 - Parte 9.3: Isolamento Multi-usuário nos Controllers e Proteção contra IDOR

* **Data:** 07/12/2026
* **Etapa:** Etapa 9 - Parte 9.3 (Executada por Guilherme Buratto)

### 12.1. Problema / Requisito Trabalhado
Proteger todos os endpoints financeiros da API (`/api/categorias`, `/api/movimentacoes` e `/api/dashboard`) exigindo autenticação via JWT e garantindo que cada usuário autenticado acesse, crie, edite e exclua exclusivamente seus próprios registros, eliminando vulnerabilidades de acesso cruzado entre contas (IDOR — *Insecure Direct Object Reference*).

### 12.2. Texto Exato dos Prompts Utilizados
```text
sim
```
*(Autorização do estudante para avançar para a Parte 9.3)*

### 12.3. Refinamentos e Ações Executadas
1. **Proteção de Rotas (`categoriaRoutes.js`, `movimentacaoRoutes.js`, `dashboardRoutes.js`):**
   - Adição de `router.use(authMiddleware)` no início de cada roteador, assegurando que nenhum endpoint financeiro fique exposto sem sessão válida.
2. **Isolamento em `categoriaController.js`:**
   - `listar`: escopo obrigatório `where: { usuarioId: req.usuarioId }`.
   - `buscarPorId`, `atualizar`, `excluir`: substituição de `findUnique({ where: { id } })` por `findFirst({ where: { id, usuarioId: req.usuarioId } })`, retornando `404` quando o recurso não pertence ao usuário.
   - `criar`: gravação obrigatória de `usuarioId: req.usuarioId`.
   - `excluir`: contagem de movimentações vinculadas filtrada por `{ categoriaId: id, usuarioId: req.usuarioId }`, mantendo a trava do Requisito 3.4.
3. **Isolamento em `movimentacaoController.js`:**
   - `listar`, `buscarPorId`, `atualizar`, `excluir`: filtragem e validação estritas por `usuarioId: req.usuarioId`.
   - `criar` e `atualizar`: validação de que `categoriaId` pertence ao próprio usuário autenticado (`findFirst({ where: { id: catId, usuarioId: req.usuarioId } })`), bloqueando a vinculação de despesas/receitas a categorias de terceiros.
4. **Isolamento em `dashboardController.js`:**
   - `obterResumo`: inicialização de `const where = { usuarioId: req.usuarioId }` garantindo que totais, gráficos e movimentações recentes reflitam apenas a conta autenticada.
5. **Validação Automatizada (Dois Usuários Simultâneos):**
   - Verificado bloqueio `401` sem cookie em `/categorias`, `/movimentacoes` e `/dashboard/resumo`.
   - Comprovado isolamento total entre Usuário A e Usuário B e bloqueio `404` em 7 vetores de ataque IDOR (leitura, edição, exclusão e vinculação cruzada de categoria/movimentação), além da manutenção da trava `400` do Requisito 3.4.

### 12.4. Decisões de Engenharia
* **Retorno `404 Not Found` (em vez de `403 Forbidden`) para Recursos de Outros Usuários:** Não revelar se um ID numérico existe na base pertencente a outra conta evita vazamento de metadados sobre volume ou existência de registros de terceiros.
* **`router.use(authMiddleware)` no Nível do Roteador:** Aplicar o middleware globalmente no roteador de cada recurso reduz o risco de esquecer a proteção em novos endpoints futuros.

---

## 13. Etapa 9 - Parte 9.4: Telas de Login, Cadastro e Gerenciamento de Sessão no Frontend

* **Data:** 07/12/2026
* **Etapa:** Etapa 9 - Parte 9.4 (Executada por Guilherme Buratto)

### 13.1. Problema / Requisito Trabalhado
Conectar a interface web React ao sistema de autenticação JWT baseado em cookies `HttpOnly` recém-implementado no backend, disponibilizando telas modernas e responsivas de Login e Cadastro compatíveis com o Modo Escuro, identificação da conta logada com botão de saída no cabeçalho e redirecionamento automático ao expirar a sessão (`401`).

### 13.2. Texto Exato dos Prompts Utilizados
```text
sim!
```
*(Autorização do estudante para implementar a Parte 9.4 e concluir a Etapa 9)*

### 13.3. Refinamentos e Ações Executadas
1. **Camada HTTP (`frontend/src/services/api.js`):**
   - Inclusão de `credentials: 'include'` em todas as chamadas `fetch` para envio/recebimento automático do cookie `HttpOnly` entre `localhost:5173` e `localhost:3000`.
   - Criação do `authService` (`login`, `cadastro`, `logout`, `me`).
   - Adição do callback global `setOnUnauthorized` disparado exclusivamente quando rotas protegidas (fora de `/auth/login`, `/auth/cadastro`, `/auth/me` e `/auth/logout`) retornam `HTTP 401`.
2. **Gerenciamento Global de Sessão (`frontend/src/contexts/AuthContext.jsx` e `main.jsx`):**
   - Criação do `AuthProvider` realizando verificação inicial via `GET /api/auth/me` ao carregar a aplicação.
   - Integração com `setOnUnauthorized` para limpar a sessão e apresentar aviso amigável no Login caso o cookie expire.
3. **Telas de Autenticação (`LoginPage.jsx` e `CadastroPage.jsx`):**
   - Layout centralizado usando integralmente as variáveis CSS do tema (suporte automático ao Modo Claro e Modo Escuro), incluindo botão de alternância de tema no topo.
   - Campos com ícones vetoriais (`lucide-react`), alternador de visibilidade de senha (`Eye`/`EyeOff`), feedback de erros via `FeedbackAlert`, atalho opcional para conta demo (`demo@meufinanceiro.com` / `demo1234`) no Login e validação de confirmação de senha no Cadastro.
4. **Cabeçalho e Ciclo de Vida no `App.jsx` (`Header.jsx` e `App.jsx`):**
   - Exibição do chip com o nome do usuário logado (`title` com o e-mail) e botão **Sair** no cabeçalho.
   - Limpeza imediata de todos os estados financeiros em memória (`resumo`, `categorias`, `movimentacoes`, filtros e modais) ao fazer logout, evitando vazamento visual entre contas ao trocar de usuário.
   - Refinamento no tratamento de erros de `carregarDados()` para não marcar o backend como offline em respostas `401`.
5. **Estilização Responsiva (`frontend/src/index.css`) e Build:**
   - Adição dos estilos `.auth-screen`, `.auth-card`, `.header-right`, `.user-chip`, `.logout-btn` e media queries para `max-width: 640px`.
   - Build validado via `npm run build` (2.443 módulos transformados em 6.78s, 0 erros).

### 13.4. Decisões de Engenharia
* **Separação entre Erro de Sessão (`401`) e Erro de Rede (`status 0`):** Tratar `401` apenas em rotas protegidas evita que uma senha digitada errada no login ou o carregamento inicial sem cookie dispare falsos avisos de "sessão expirada" ou marque o servidor como offline.
* **Limpeza Completa de Estados no Logout:** Zerar `resumo`, `categorias` e `movimentacoes` no `useEffect([usuario?.id])` garante isolamento visual imediato caso dois usuários usem o mesmo navegador em sequência.

---

## 14. Etapa 10 - Parte 10.1: Modelagem de Cartões de Crédito, Compras Parceladas e Faturas

* **Data:** 07/12/2026
* **Etapa:** Etapa 10 - Parte 10.1 (Executada por Guilherme Buratto)

### 14.1. Problema / Requisito Trabalhado
Estruturar o modelo relacional no PostgreSQL (via Prisma ORM) para gerenciar cartões de crédito, limites, compras à vista e parceladas e pagamento de faturas mensais **sem distorcer o saldo líquido em conta** mantido em `movimentacoes`, mantendo isolamento completo por `usuarioId` e precisão monetária `Decimal(10,2)`.

### 14.2. Texto Exato dos Prompts Utilizados
```text
Não, eu posso fazer. Vamos fazer!!
```

```text
pronto, fechei
```
*(Decisão do estudante em assumir a Etapa 10 e encerramento do servidor local para liberar o lock do Windows durante `prisma generate`)*

### 14.3. Refinamentos e Ações Executadas
1. **Modelagem Relacional em `backend/prisma/schema.prisma`:**
   - `CartaoCredito` (`cartoes_credito`): armazena `nome`, `limite` (`Decimal(10,2)`), `diaFechamento`, `diaVencimento`, `cor` e `usuarioId` (`onDelete: Cascade`).
   - `CompraCartao` (`compras_cartao`): representa a compra original (`descricao`, `valorTotal`, `totalParcelas`, `dataCompra`) vinculada ao cartão (`onDelete: Cascade`), à categoria (`onDelete: Restrict`, preservando o Requisito 3.4) e ao usuário.
   - `ParcelaCartao` (`parcelas_cartao`): cada parcela individual (`numeroParcela`, `valor`, `mesFatura`, `anoFatura`, `paga`) com índice composto `@@index([cartaoId, anoFatura, mesFatura])` para consultas rápidas de fatura mensal e cálculo de limite consumido.
   - `FaturaCartao` (`faturas_cartao`): registra o pagamento mensal da fatura (`@@unique([cartaoId, ano, mes])`, `paga`, `dataPagamento`, `valorPago`) e referência opcional `movimentacaoId` (`@unique`, `onDelete: SetNull`) para a despesa criada na conta corrente no momento do pagamento.
2. **Migração e Resolução de Lock no Windows (`EPERM`):**
   - Criação e aplicação da migração `20261207192609_add_cartoes_credito_parcelas_faturas` no PostgreSQL (8 tabelas ativas confirmadas via `\dt`).
   - Diagnóstico do erro `EPERM` na renomeação de `query_engine-windows.dll.node` causado pelo processo do servidor backend ainda aberto; após encerramento pelo estudante, `npx prisma generate` concluiu em 87ms.
3. **Atualização do `seed.js`:**
   - Adição idempotente do `Cartão Demo` (limite R$ 3.000,00, fechamento dia 5, vencimento dia 12, cor `#805AD5`) para o usuário demo.

### 14.4. Decisões de Engenharia
* **Separação entre Compras/Parcelas no Cartão e `Movimentacao` da Conta:** Compras parceladas não entram imediatamente no saldo bancário; o impacto no saldo ocorre apenas quando o usuário paga a fatura mensal, gerando uma `Movimentacao` vinculada via `FaturaCartao.movimentacaoId`.
* **Cálculo Realista de Limite via Parcelas em Aberto:** Modelar `ParcelaCartao` com a flag `paga` permite calcular o limite usado somando exatamente todas as parcelas ainda não pagas (`paga: false`), liberando o limite proporcionalmente a cada fatura quitada.

---

## 15. Etapa 10 - Parte 10.2: API REST de Cartões de Crédito, Parcelamento e Faturas

* **Data:** 07/12/2026
* **Etapa:** Etapa 10 - Parte 10.2 (Executada por Guilherme Buratto)

### 15.1. Problema / Requisito Trabalhado
Construir a API RESTful completa e multi-usuário para gestão de cartões de crédito, lançamento de compras à vista e parceladas com cálculo correto do ciclo de fechamento/faturas e divisão exata de centavos, bem como consulta, pagamento (integrado à conta corrente) e estorno de faturas mensais.

### 15.2. Texto Exato dos Prompts Utilizados
```text
podemos sim
```
*(Autorização do estudante para avançar para a Parte 10.2)*

### 15.3. Refinamentos e Ações Executadas
1. **Controller e Rotas de Cartões (`backend/src/controllers/cartaoController.js` e `backend/src/routes/cartaoRoutes.js`):**
   - Proteção global do roteador com `router.use(authMiddleware)` e filtro obrigatório por `usuarioId: req.usuarioId` em todas as queries.
   - **CRUD de Cartões:** `GET`, `POST`, `PUT`, `DELETE /api/cartoes`, retornando `limite`, `limiteUsado`, `limiteDisponivel` e `percentualUso` via `prisma.parcelaCartao.aggregate` (`paga: false`), e bloqueando exclusão (`400`) se houver parcelas em aberto.
   - **Compras à Vista e Parceladas:** `GET /api/cartoes/:id/compras`, `POST /api/cartoes/:id/compras` e `DELETE /api/cartoes/compras/:compraId`, validando limite disponível, categoria do tipo `DESPESA` pertencente ao usuário, ciclo de fechamento (`diaCompra >= diaFechamento` → entra no mês seguinte; `< diaFechamento` → mês atual) e divisão exata em centavos inteiros (ex: `R$ 100,00 / 3` → `33,34 + 33,33 + 33,33`).
   - **Faturas Mensais:** `GET /api/cartoes/:id/fatura?mes=&ano=`, `POST /api/cartoes/:id/fatura/pagar` e `POST /api/cartoes/:id/fatura/estornar`, executando em `prisma.$transaction` a criação/remoção da `Movimentacao` na conta corrente, a marcação das parcelas e a liberação/restauração do limite.
2. **Registro em `server.js` e Trava Referencial em `categoriaController.js`:**
   - Montagem de `app.use('/api/cartoes', cartaoRoutes)`.
   - Atualização de `categoriaController.excluir` para contabilizar tanto `movimentacoes` quanto `compras_cartao`, retornando `HTTP 400` informativo caso a categoria possua compras vinculadas.
3. **Validação Automatizada (10 Blocos de Teste):**
   - Comprovados: bloqueio `401` sem cookie, regra de fechamento (antes e depois do dia de corte), centavos exatos, preservação do saldo em conta antes do pagamento, bloqueio de limite insuficiente (`400`), pagamento e estorno de fatura refletindo no Dashboard e no limite, trava de categoria (`400`) e 4 vetores IDOR bloqueados com `404`.

### 15.4. Decisões de Engenharia
* **Cálculo de Parcelas em Centavos Inteiros (`Math.round(valor * 100)`):** Evita diferenças de centavos causadas por dízimas em ponto flutuante (ex: `100 / 3 = 33.3333...`), alocando o resto da divisão na 1ª parcela para que a soma das parcelas corresponda exatamente ao valor total da compra.
* **Parse Seguro de Data (`YYYY-MM-DD` em UTC):** Extrair `ano`, `mes` e `dia` diretamente da string ISO evita que fusos horários negativos (UTC-3) desloquem o dia da compra para o dia anterior e alterem incorretamente o mês da fatura perto do dia de fechamento.
* **Suporte a Estorno de Fatura (`/fatura/estornar`):** Permite desfazer um pagamento acidental de forma atômica, removendo a movimentação correspondente e reabrindo as parcelas sem exigir edição manual no banco.

---

## 16. Etapa 10 - Parte 10.3: Interface de Cartões de Crédito, Faturas e Compras Parceladas no Frontend

* **Data:** 07/12/2026
* **Etapa:** Etapa 10 - Parte 10.3 (Executada por Guilherme Buratto)

### 16.1. Problema / Requisito Trabalhado
Construir a interface completa de gerenciamento de cartões de crédito no frontend React, integrada à API `/api/cartoes`, compatível com Modo Claro/Escuro e dispositivos móveis, permitindo cadastrar cartões, visualizar limite usado/disponível, lançar compras à vista ou parceladas e consultar, pagar ou estornar faturas mensais com sincronização imediata com o Dashboard e o extrato de movimentações.

### 16.2. Texto Exato dos Prompts Utilizados
```text
sim
```
*(Autorização do estudante para implementar a Parte 10.3 e concluir a Etapa 10)*

### 16.3. Refinamentos e Ações Executadas
1. **Camada de Serviços (`frontend/src/services/api.js`) e Navegação (`NavTabs.jsx`):**
   - Adição do `cartaoService` cobrindo CRUD de cartões, compras (`listarCompras`, `criarCompra`, `excluirCompra`) e faturas (`obterFatura`, `pagarFatura`, `estornarFatura`).
   - Inclusão da aba **Cartões** com ícone `CreditCard` e contador dinâmico em `NavTabs.jsx`.
2. **Modais e Página Dedicada (`CartaoModal.jsx`, `CompraCartaoModal.jsx`, `CartoesPage.jsx`):**
   - `CartaoModal.jsx`: cadastro e edição de cartão com limite total, dia de fechamento, dia de vencimento e seletor de cor (sem fechamento acidental por clique no backdrop).
   - `CompraCartaoModal.jsx`: registro de compra à vista ou em até 48 parcelas, com prévia automática do valor por parcela, lembrete do dia de fechamento do cartão selecionado e filtro restrito a categorias do tipo `DESPESA`.
   - `CartoesPage.jsx`: grade interativa de cartões com barra de progresso semântica de limite (verde, âmbar ≥ 75%, vermelho ≥ 90%), painel da fatura mensal com seletor `< Mês Ano >`, badges de status (`Paga`, `Em Aberto`, `Sem Lançamentos`), ações **Pagar Fatura** / **Estornar Pagamento** e painel de histórico de compras registradas.
3. **Evolução do `ConfirmModal.jsx` e Orquestração no `App.jsx`:**
   - Adição da prop opcional `variante` (`'danger' | 'primary'`) e `textoProcessando` no `ConfirmModal.jsx` para confirmações positivas (como pagar fatura) mantendo retrocompatibilidade.
   - Ao registrar uma nova compra, a interface posiciona automaticamente o seletor de fatura no mês da 1ª parcela gerada para feedback visual imediato.
   - Ao pagar ou estornar fatura, `carregarDados()` e `carregarDetalhesCartao()` são disparados em paralelo, mantendo Dashboard, Movimentações e Cartões 100% sincronizados.
4. **Estilização Responsiva e Modo Escuro (`frontend/src/index.css`) + Build:**
   - Adição dos estilos `.credit-cards-grid`, `.credit-card-item`, `.fatura-summary-box`, `.fatura-status-badge`, `.parcela-pill`, `.compra-parcela-preview` e media queries para `max-width: 640px`.
   - Build validado via `npm run build` (2.446 módulos transformados em 522ms, 0 erros).

### 16.4. Decisões de Engenharia
* **Feedback Imediato no Ciclo da 1ª Parcela:** Como uma compra feita após o dia de fechamento cai no mês seguinte, mover automaticamente o seletor de fatura para o `mesFatura`/`anoFatura` da 1ª parcela evita confusão do usuário sobre "onde foi parar a compra recém-lançada".
* **Barra de Limite com Semáforo Visual:** Destacar em âmbar a partir de 75% e vermelho a partir de 90% oferece leitura intuitiva imediata da saúde do limite de crédito.

---

## 17. Etapa 11 - Parte 11.1: Gráfico de Evolução Mensal (Receitas × Despesas) no Dashboard

* **Data:** 07/12/2026
* **Etapa:** Etapa 11 - Parte 11.1 (Executada por Guilherme Buratto)

### 17.1. Problema / Requisito Trabalhado
Enriquecer a visão analítica do Dashboard com um histórico comparativo dos últimos 6 meses entre Receitas e Despesas, permitindo ao usuário identificar tendências de gastos, meses superavitários/deficitários e evolução patrimonial ao longo do tempo.

### 17.2. Texto Exato dos Prompts Utilizados
```text
Simm bora fazer
```
*(Autorização do estudante para avançar para a Etapa 11 iniciando pela Parte 11.1)*

### 17.3. Refinamentos e Ações Executadas
1. **Endpoint Analítico (`GET /api/dashboard/evolucao`):**
   - Implementação de `obterEvolucao` em `backend/src/controllers/dashboardController.js` e montagem em `backend/src/routes/dashboardRoutes.js` (protegido por `authMiddleware`).
   - Geração de slots cronológicos contínuos para os últimos `N` meses (padrão `6`, aceitando `3` a `12`), preenchendo com `0` os meses sem movimentações para evitar saltos visuais no eixo X.
   - Consulta filtrada por `usuarioId: req.usuarioId` e agrupamento em UTC por `YYYY-MM`, retornando `receitas`, `despesas` e `saldo`.
2. **Integração no Frontend (`api.js`, `App.jsx`, `DashboardPage.jsx`, `index.css`):**
   - Adição de `dashboardService.obterEvolucao` em `frontend/src/services/api.js`.
   - Carregamento paralelo em `carregarDados()` no `App.jsx` e limpeza automática no logout.
   - Adição do painel full-width **Evolução Mensal (Receitas × Despesas)** em `DashboardPage.jsx` utilizando `BarChart`, `Bar`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend` e `ResponsiveContainer` do Recharts, estilizado com variáveis CSS para suporte nativo ao Modo Escuro e eixo Y abreviado (`R$ 1k`).
3. **Validação:**
   - Script automatizado comprovando `401` sem cookie, retorno dos 6 meses contínuos (`Jul/26` a `Dez/26`) e exatidão das somas mensais.
   - Build de produção do frontend aprovado via `npm run build` (`551ms`, 0 erros).

### 17.4. Decisões de Engenharia
* **Preenchimento de Meses Sem Movimento no Backend:** Garantir a série temporal contínua na API simplifica o componente React e impede que o gráfico distorça o espaçamento entre meses quando o usuário não teve lançamentos em algum mês intermediário.
* **Formatação Compacta no Eixo Y (`R$ 1.5k`):** Evita que valores altos ocupem excesso de largura horizontal em telas de smartphones.

---

## 18. Etapa 11 - Parte 11.2: Metas de Gastos por Categoria e Exportação de Extrato em CSV

* **Data:** 07/12/2026
* **Etapa:** Etapa 11 - Parte 11.2 (Executada por Guilherme Buratto)

### 18.1. Problema / Requisito Trabalhado
Permitir que o usuário defina tetos mensais de gastos em categorias de despesa com acompanhamento visual automático no Dashboard (alertando quando se aproxima ou ultrapassa o orçamento) e oferecer exportação do extrato filtrado de movimentações em formato `.csv` compatível com planilhas (Excel/Google Sheets).

### 18.2. Texto Exato dos Prompts Utilizados
```text
vamos, ja fechei os terminais
```
*(Autorização do estudante para avançar para a Parte 11.2 após encerrar os servidores locais)*

### 18.3. Refinamentos e Ações Executadas
1. **Modelagem e Migração Prisma (`schema.prisma`):**
   - Inclusão da coluna opcional `metaMensal Decimal? @map("meta_mensal") @db.Decimal(10, 2)` em `Categoria`.
   - Geração e aplicação da migração `20261207200120_add_meta_mensal_categoria` e regeneração do Prisma Client (`90ms`).
2. **Backend (`categoriaController.js` e `dashboardController.js`):**
   - Validação opcional de `metaMensal > 0` apenas para categorias `DESPESA` (categorias `RECEITA` mantêm `null`).
   - Cálculo de `metasPorCategoria` no `obterResumo` cruzando todas as categorias com meta configurada com o gasto real no período selecionado, classificando em `ok` (< 80%), `atencao` (80%–100%) e `excedida` (> 100%).
3. **Frontend — Metas e Exportação CSV:**
   - `CategoriaModal.jsx`: campo opcional de meta mensal para categorias de `DESPESA`.
   - `CategoriasPage.jsx`: badge `Meta: R$ ...` nos cards configurados.
   - `DashboardPage.jsx`: painel **Metas de Gastos por Categoria** com barras de progresso semânticas, percentual e valor restante ou excedido.
   - `frontend/src/utils/exportCsv.js` e `MovimentacoesPage.jsx`: geração de arquivo `meufinanceiro-extrato-YYYY-MM-DD.csv` no cliente respeitando os filtros ativos na tela, utilizando BOM UTF-8 (`\uFEFF`), separador `;` e vírgula decimal para abertura imediata sem quebra de acentos no Excel em português.
4. **Validação:**
   - Teste automatizado confirmando criação de meta, alerta `atencao` (90%) e `excedida` (120%) no endpoint `/api/dashboard/resumo`.
   - Build de produção do Vite aprovado (`533ms`, 0 erros).

### 18.4. Decisões de Engenharia
* **BOM UTF-8 (`\uFEFF`) e Separador Ponto-e-Vírgula (`;`):** O Microsoft Excel em português do Brasil usa `;` como delimitador padrão de colunas e exige o BOM UTF-8 para reconhecer acentos como `ç`, `ã` e `á` ao abrir o arquivo com duplo clique.
* **Exportação Respeitando os Filtros Ativos:** Exportar `movimentacoesFiltradas` permite ao usuário gerar relatórios sob medida (ex: apenas despesas de Alimentação de um mês específico) sem precisar editar a planilha depois.

---

## 19. Etapa 11 - Parte 11.3: Testes Integrados Ponta a Ponta e Encerramento da Parte 2 (v2.0)

* **Data:** 07/12/2026
* **Etapa:** Etapa 11 - Parte 11.3 (Executada por Guilherme Buratto)

### 19.1. Problema / Requisito Trabalhado
Executar a bateria final de testes integrados cobrindo todas as funcionalidades desenvolvidas ao longo da Parte 2 (Etapas 7 a 11) em conjunto, validar o build final de produção do frontend e atualizar a documentação principal do repositório (`README.md`, `PLANO_DE_DESENVOLVIMENTO_PARTE_2.md` e `DOCUMENTACAO_IA_PARTE_2.md`) para a entrega da **Versão 2.0**.

### 19.2. Texto Exato dos Prompts Utilizados
```text
sim senhor
```
*(Autorização do estudante para concluir a Parte 11.3 e encerrar a Parte 2)*

### 19.3. Refinamentos e Ações Executadas
1. **Bateria Integrada E2E da Versão 2.0:**
   - Validação de bloqueio `401` sem cookie em todas as 6 rotas protegidas (`/auth/me`, `/categorias`, `/movimentacoes`, `/dashboard/resumo`, `/dashboard/evolucao`, `/cartoes`).
   - Cadastro simultâneo de 2 usuários independentes confirmando criação automática das 12 categorias padrão por conta.
   - Cenário integrado completo: configuração de meta mensal (R$ 400 em Alimentação) + lançamento de receita (R$ 3.000) e despesa (R$ 350 → alerta `87.5% atencao`) + criação de cartão (limite R$ 2.000) + compra parcelada (R$ 600 em 3x) mantendo saldo em conta intacto (`R$ 2.650`) + pagamento da fatura de dezembro (`R$ 200`) reduzindo saldo para `R$ 2.450`, liberando limite para `R$ 1.600` e refletindo imediatamente na Evolução Mensal de 6 meses (`receitas: 3000, despesas: 550, saldo: 2450`).
   - Validação de isolamento total multi-usuário (`404` em tentativas de acesso cruzado do Usuário 2) e manutenção da trava referencial do Requisito 3.4 (`400` ao tentar excluir categoria em uso).
   - Limpeza dos usuários temporários de teste no PostgreSQL.
2. **Build Final do Frontend:**
   - Execução de `npm run build` no Vite concluída em `539ms` (2.447 módulos transformados, 0 erros).
3. **Atualização Completa do `README.md` (Versão 2.0):**
   - Documentação atualizada abrangendo Autenticação JWT/Cookies `HttpOnly`, Modo Escuro, Cartão de Crédito/Faturas, Gráfico de Evolução de 6 meses, Metas por Categoria, Exportação CSV, credenciais da conta demo (`demo@meufinanceiro.com` / `demo1234`), estrutura de diretórios modularizada e tabela completa de todos os endpoints da API REST.

### 19.4. Decisões de Engenharia
* **Validação Integrada Antes do Fechamento:** Executar um cenário único que atravessa Autenticação → Categorias/Metas → Movimentações → Cartões/Parcelas → Pagamento de Fatura → Dashboard/Evolução garante que nenhum módulo introduziu regressões nos demais.
