# Portfólio — CP3 · Stack e Harness Engineering

SPA de portfólio em **Vite + React 19 + TypeScript**, com projetos vindos da API do GitHub,
formulário de contato e painel administrativo protegido. Construída de ponta a ponta com um
agente de IA (Claude Code) conduzido por um **harness versionado**: regras em `CLAUDE.md`,
verificações automáticas em hooks de git e CI, e métricas medidas antes de cada otimização.

|                       |                                                                                                 |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| **Demo**              | [delvane-portfolio.vercel.app](https://delvane-portfolio.vercel.app)                            |
| **Repositório**       | [github.com/sampaiodelvane/Portif-lio](https://github.com/sampaiodelvane/Portif-lio)            |
| **Lighthouse mobile** | Performance **97–100** · Acessibilidade **100** · SEO **100** ([detalhes](docs/performance.md)) |
| **Testes**            | 114 testes (Vitest + Testing Library) · cobertura de 88% das instruções                         |

---

## Sumário

1. [Rodando o projeto](#1-rodando-o-projeto)
2. [Funcionalidades](#2-funcionalidades)
3. [Arquitetura](#3-arquitetura)
4. [Decisões de engenharia e trade-offs](#4-decisões-de-engenharia-e-trade-offs)
5. [Qualidade: testes, lint e CI](#5-qualidade-testes-lint-e-ci)
6. [Harness de IA](#6-harness-de-ia)
7. [Deploy e configuração de serviços](#7-deploy-e-configuração-de-serviços)

---

## 1. Rodando o projeto

Requisitos: **Node 22.22+** (o `.nvmrc` fixa a 24).

```bash
npm install                    # também instala os hooks do Husky
cp .env.example .env.local     # preencha ao menos VITE_GITHUB_USERNAME
npm run dev                    # http://localhost:5173
```

> No PowerShell do Windows, se a política de execução bloquear o `npm`, use `npm.cmd`.

| Script                                 | O que faz                                                       |
| -------------------------------------- | --------------------------------------------------------------- |
| `npm run dev`                          | Servidor de desenvolvimento                                     |
| `npm run build`                        | Typecheck + build de produção em `dist/`                        |
| `npm run lint` / `lint:fix`            | Biome: lint, formatação e organização de imports                |
| `npm run typecheck`                    | TypeScript em modo strict                                       |
| `npm test` / `test:watch` / `coverage` | Vitest + Testing Library                                        |
| `npm run perf:bundle`                  | Bytes do carregamento inicial (gzip) e maiores chunks           |
| `npm run perf:lighthouse`              | Lighthouse mobile no build de produção (mediana de 3 execuções) |

### Variáveis de ambiente

Todas são **públicas** (prefixo `VITE_`, embutidas no bundle). Nenhum segredo de servidor vai
para o front-end. O `.env` real **nunca** é versionado: o `.gitignore` o ignora, um hook de
pre-commit bloqueia `git add -f` e o CI falha se algum `.env` aparecer no repositório.

| Variável                                       | Obrigatória | Sem ela…                                          |
| ---------------------------------------------- | ----------- | ------------------------------------------------- |
| `VITE_GITHUB_USERNAME`                         | Sim         | Páginas de projetos mostram aviso de configuração |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | Não         | App usa o **modo demonstração** (localStorage)    |

**Senha do painel (modo local):** sem Supabase, defina o acesso com `npm run admin:senha`. O
comando pergunta e-mail e senha (a senha não aparece na tela) e grava em
`src/content/admin-access.ts` só o **hash PBKDF2-SHA256 com sal**, nunca a senha; depois é
commit e push. A conferência acontece no navegador: barra o login, mas não é segurança de
servidor. Não expõe nada porque, nesse modo, cada visitante só vê os dados do próprio navegador.
Para dados compartilhados e segurança real, use o Supabase.

---

## 2. Funcionalidades

- **Vitrine curada de projetos** — 7 projetos selecionados (públicos e privados) com nome de
  exibição, contexto, descrição, funcionalidades e tecnologias escritos à mão em
  [`src/content/projects.ts`](src/content/projects.ts). Nos públicos, a API do GitHub
  complementa com data do último push, porcentagem de linguagens e link do código. Busca (sem
  acento/maiúscula) e filtro por tecnologia guardados na URL (`?q=&tech=`); detalhe em URL
  canônica e legível, como `/projetos/adega-bordo`. Cada projeto pode ter link do sistema
  publicado e de uma demonstração pública com dados fictícios (que ganha o destaque).
- **Vitrine na home** — até 3 projetos escolhidos no painel; sem escolha, os 3 primeiros do catálogo.
- **Contato** — React Hook Form + Zod, erros acessíveis por campo, botão bloqueado durante o
  envio, honeypot anti-bot; envia e-mail (FormSubmit) e grava cópia no painel em paralelo.
- **Painel protegido** (`/admin`) — login, redirecionamento de volta à URL pedida, mensagens
  com filtro de não lidas, marcar lida/não lida e excluir com confirmação (atualização
  otimista com rollback), seleção de projetos em destaque.
- **Orçamento sem preços** (`/orcamento`) — o cliente escolhe o tipo de projeto (landing page,
  site, loja, sistema ou aplicativo) e marca funcionalidades (carrinho persistente, IA por voz,
  agendamento, login…). Ao enviar, vê na hora o **roteiro** (`/orcamento/roteiro`): materiais que
  vou pedir de acordo com as escolhas (logotipo, cores, lista de produtos, fotos…), as 5 fases com
  prazo e dois planos de entrega (completa ou em etapas). Dá para imprimir ou salvar em PDF.
- **Montador de prompt** (`/admin/orcamentos`, restrito) — abre o pedido (salvo ou colado pelo
  código que chega por e-mail), sugere quais projetos do portfólio servem de base, marca os
  materiais recebidos e gera o prompt para criar o projeto do cliente com o Claude Code, já com
  as regras do harness. O prompt não leva nome, e-mail nem telefone do cliente.
- **Tema claro/escuro** — segue o sistema até o usuário escolher; escolha persistida e aplicada
  antes da primeira pintura (sem "flash").
- **Rotas** — 404 dentro do layout, página de erro que reconhece falha de chunk após deploy e
  sugere recarregar, `vercel.json` com rewrite de SPA (recarregar em qualquer URL funciona).

---

## 3. Arquitetura

### Camadas

```
src/
  pages/       Uma por rota. Compõe componentes e hooks. Única camada com default export (React.lazy).
  components/  UI reutilizável. Nunca chama fetch nem importa services/.
    ui/          Primitivos: Skeleton, FormField, StatusMessage.
    layout/      RootLayout, SiteHeader, SiteFooter.
    projects/    Cards, grid, filtros, linguagens do repositório.
    contact/     ContactForm.
    dashboard/   MessagesPanel, FeaturedPanel.
  hooks/       Ligam services ao React (TanStack Query) e lógica de UI reutilizável.
  services/    Acesso a APIs externas. Funções tipadas, sem React.
    backend/     Interfaces + implementações Supabase e modo demonstração.
  context/     Providers globais (tema, auth). Contexto em *-context.ts, Provider em *Provider.tsx.
  routes/      Árvore de rotas, guarda (ProtectedRoute), loaders lazy e caminhos.
  lib/         Utilitários: env tipado, QueryClient, schemas Zod, formatação, erros tipados.
  content/     Conteúdo editorial: catálogo curado de projetos (com teste de integridade).
  types/       Tipos de domínio (PortfolioProject, GithubRepo, ContactMessage, AuthUser…).
  test/        Setup e utilitários de teste (renderRoute, mockFetch, fixtures).
supabase/migrations/   Esquema SQL com Row Level Security.
scripts/               Guarda de .env, relatório de bundle, Lighthouse.
```

**Direção das dependências:** `pages → components / hooks → services → types`. `lib/` e
`types/` podem ser usados por todos. Erros que a UI precisa inspecionar (`GithubApiError`,
`BackendError`) moram em `lib/` justamente para componentes não importarem `services/`.

### Fluxo de dados

```mermaid
flowchart LR
  subgraph UI
    P[pages] --> C[components]
    P --> H[hooks]
    C --> H
  end
  H -- "catálogo local" --> CT[(content/projects.ts<br/>curadoria)]
  H -- "useQuery / useMutation" --> Q[(TanStack Query<br/>cache em memória)]
  Q --> S[services]
  S -- "fetch + Zod + ETag" --> GH[(API do GitHub)]
  S --> E[(FormSubmit)]
  S --> B{backend/index.ts}
  B -- "sem VITE_SUPABASE_*" --> L[(localStorage<br/>modo demo)]
  B -- "público: REST + fetch" --> SR[(Supabase PostgREST)]
  B -- "admin: import dinâmico" --> SJ[(supabase-js<br/>Auth + RLS)]
```

1. Componentes nunca chamam `fetch`. Pedem dados a um hook (`useGithubRepos`, `useAdminMessages`).
2. O hook usa TanStack Query com chaves hierárquicas (`['github', user, 'repos']`), o que dá
   cache, deduplicação, estados declarativos e invalidação.
3. O service faz a requisição, **valida a resposta com Zod** e converte para o tipo de domínio
   (`html_url` → `url`, `stargazers_count` → `stars`). Se a API mudar, quebra num lugar só.
4. O backend é escolhido em tempo de execução pela presença das variáveis do Supabase.
   Componentes só conhecem as interfaces `PublicBackend` / `AdminBackend`.
5. A vitrine (`usePortfolioProjects`) parte do **catálogo local** e apenas _complementa_ os
   projetos públicos com dados da API (`mergeWithGithub`). A lista aparece na hora e continua
   completa se a API falhar ou a cota acabar — só somem data e linguagens. Repositórios
   privados nunca são consultados (a API pública nem os enxerga).

### Economia da cota do GitHub (60 req/h por IP, sem token)

Token não pode ir para o front-end, então a API é usada sem autenticação. Quatro camadas
evitam esgotar a cota:

| Camada         | Mecanismo                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------- |
| Memória        | `staleTime` de 10 min: navegar entre páginas não refaz a requisição                                |
| Navegador      | Cache por **ETag** no localStorage: ao recarregar, o GitHub responde **304**, que não consome cota |
| Uma chamada só | Lista, detalhe e home usam a mesma consulta `/users/:user/repos`; o detalhe só busca as linguagens |
| Resiliência    | **stale-if-error**: com a cota esgotada ou sem rede, mostra a última versão salva                  |

Rate limit e 404 não têm retry (repetir só gastaria cota). A UI mostra o horário em que a
cota volta.

### Segurança

- **RLS no Supabase** ([migração](supabase/migrations/20261030000000_init.sql)): anônimo só
  **insere** mensagem e **lê** destaques; leitura/edição de mensagens e escrita de destaques
  exigem usuário em `admin_users`. A anon key é pública por design.
- Destaques são trocados por uma função SQL `security definer` atômica com checagem de admin.
- Redirecionamento pós-login passa por `safeRedirectPath()` (bloqueia open redirect).
- Links externos vindos da API passam por `toSafeExternalUrl()` (bloqueia `javascript:`).
- Cabeçalhos `nosniff`, `Referrer-Policy` e `X-Frame-Options` no `vercel.json`.

---

## 4. Decisões de engenharia e trade-offs

| Decisão                         | Opções avaliadas                                         | Critério decisivo                                                                               | Escolha                                                                 | O que foi preterido e por quê                                                                                                                                                                      |
| ------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build / framework               | Vite, Next.js, CRA                                       | Portfólio estático sem necessidade de SSR; deploy simples                                       | **Vite 8** (Rolldown)                                                   | Next.js: SSR/servidor sem benefício aqui e mais complexidade de deploy. CRA: descontinuado.                                                                                                        |
| Roteamento                      | React Router v6, **v8**, TanStack Router                 | API estável e conhecida, data router com `errorElement`                                         | **React Router v8**                                                     | O briefing citava v6, mas a v8 é a atual com a mesma API de SPA. TanStack Router: tipagem melhor, porém curva maior para o escopo.                                                                 |
| Dados remotos                   | `useEffect` + `fetch`, SWR, RTK Query, TanStack Query    | Cache, deduplicação, retry configurável, mutações otimistas                                     | **TanStack Query v5**                                                   | `useEffect`: reimplementar cache e corridas. RTK Query: exige Redux. SWR: mutações menos completas.                                                                                                |
| Estado global                   | Redux, Zustand, Context                                  | Pouco estado de cliente (tema, sessão)                                                          | **Context API**                                                         | Redux/Zustand: dependência para dois valores; dado remoto já está no Query.                                                                                                                        |
| Estilo                          | Tailwind v4, CSS Modules, styled-components              | Velocidade, tokens de tema, zero runtime                                                        | **Tailwind CSS v4**                                                     | styled-components: custo de runtime. CSS Modules: tokens e variantes de dark mode mais trabalhosos.                                                                                                |
| Validação                       | Zod, **zod/mini**, Yup, Valibot                          | Um schema para form, env e API; tamanho                                                         | **zod/mini**                                                            | Zod completo: 24,5 kB gzip contra 7,4 kB (API encadeada impede tree-shaking). Valibot: menor ainda, mas menos integrado ao ecossistema.                                                            |
| Formulário                      | Controlado, Formik, React Hook Form                      | Re-renders, integração com schema                                                               | **React Hook Form**                                                     | Formik: campos controlados (mais re-renders) e manutenção menos ativa. Controlado: rerender por tecla.                                                                                             |
| Backend                         | Supabase, Firebase, só mock                              | Postgres + RLS declarativo; funcionar sem conta                                                 | **Supabase + modo demo** (adapter)                                      | Firebase: regras menos expressivas que SQL. Só mock: não serviria para produção. O adapter permite rodar e testar sem conta.                                                                       |
| Auth no modo demo               | Mock JWT "criptografado", senha no código, hash da senha | Senha fora do código; honestidade sobre segurança                                               | **Hash PBKDF2 gerado por `npm run admin:senha` + sessão com expiração** | Senha no código: qualquer um leria no bundle. JWT "criptografado" no front: a chave estaria no bundle. O hash barra o login sem revelar a senha; segurança real fica no Supabase (RLS).            |
| Supabase no front               | `supabase-js` em tudo, REST com `fetch`                  | Peso nas páginas públicas                                                                       | **REST nas públicas, supabase-js lazy no admin**                        | `supabase-js` em tudo: +54 kB gzip para todo visitante.                                                                                                                                            |
| E-mail                          | EmailJS, Formspree, FormSubmit, função serverless        | Sem backend próprio, sem SDK, **sem conta nem chave**                                           | **FormSubmit via `fetch`**                                              | EmailJS (1ª escolha): exige conta, template e 3 chaves no deploy. FormSubmit só pede um clique de ativação; o endereço fica no bundle (pode virar código aleatório).                               |
| Lint / format                   | ESLint + Prettier, **Biome**                             | Velocidade, uma configuração                                                                    | **Biome 2**                                                             | ESLint + Prettier: 2 ferramentas e mais plugins; Biome cobre a11y, hooks e nomes de arquivo.                                                                                                       |
| Testes                          | Jest, Vitest                                             | Mesma config do Vite, ESM nativo                                                                | **Vitest**                                                              | Jest: configuração extra para ESM/TS e aliases.                                                                                                                                                    |
| Pedido de orçamento até o admin | Só banco, só e-mail, e-mail com código + banco           | Chegar ao admin mesmo no modo demonstração (sem banco compartilhado)                            | **E-mail com "código do pedido" + cópia no banco**                      | Só banco: no modo demo o pedido ficaria só no navegador do cliente. Só e-mail: o painel não teria a lista. O código (JSON em Base64, validado com Zod ao abrir) leva o pedido inteiro pelo e-mail. |
| Fonte da vitrine                | Lista automática da API, catálogo curado, catálogo + API | Repositórios privados não aparecem na API; nomes de repo ruins de exibir; independência da cota | **Catálogo curado + API como complemento**                              | Só API: perderia os privados e exibiria nomes como `Landing-Page---Tema-Livre-…`. Só catálogo: perderia datas e linguagens atualizadas. Custo: editar um arquivo ao incluir projeto.               |
| Página inicial                  | Lazy como as outras, estática                            | LCP no celular                                                                                  | **Estática** (vitrine lazy)                                             | Lazy: +1 ida e volta antes do LCP. Custo: +3,6 kB no bundle inicial; ganho: LCP 2,51 s → 1,24 s.                                                                                                   |
| Fontes                          | Google Fonts, fontes do sistema                          | Zero download, zero FOUT/CLS                                                                    | **Fontes do sistema**                                                   | Web fonts: requisição extra e risco de CLS; a pilha serifada do sistema atende ao visual editorial.                                                                                                |
| Elemento 3D                     | Three.js / R3F / Spline, nenhum                          | Custo × benefício para um portfólio de código                                                   | **Não incluído**                                                        | Bundle de centenas de kB para efeito decorativo; contraria a direção visual sóbria.                                                                                                                |

---

## 5. Qualidade: testes, lint e CI

**114 testes**, cobertura de **88% das instruções / 89% das linhas**. Nenhum teste acessa a
rede: o setup bloqueia `fetch` e zera as variáveis `VITE_*`; cada teste declara o que precisa
com `mockFetch()` e `vi.stubEnv()`.

| Área                  | O que é coberto                                                                                                                                                                                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Formulário de contato | Erros por campo, foco no primeiro inválido, `aria-describedby`, limite de caracteres, botão bloqueado durante envio, clique duplo grava uma vez, FormSubmit (inclusive não ativado), falha total mantém os dados, honeypot                                                                         |
| Guarda de rotas       | Sem sessão → `/login`; sessão expirada; volta à URL pedida após login; credencial errada; logado em `/login` → `/admin`; logout bloqueia de novo; open redirect                                                                                                                                    |
| Painel                | Filtro de não lidas, marcar como lida, excluir com confirmação, limite de 3 destaques e reflexo na home                                                                                                                                                                                            |
| Vitrine e GitHub      | Catálogo íntegro (slugs, textos, links), lista sem API, privados nunca consultados, cota esgotada sem erro, busca e filtro por tecnologia, detalhe público/privado; mapeamento da API, rate limit, ETag/304, stale-if-error                                                                        |
| Orçamento             | Catálogo íntegro (ids, materiais e projetos existentes), materiais por escolha, logo/cores não pedidos quando a identidade será criada, prazos e etapas, código do pedido (acentos, quebra de linha, adulteração), envio e roteiro, prompt sem dados pessoais, montador no painel, cópia, exclusão |
| Tema e rotas          | Persistência, preferência do sistema, 404 no layout, erro de chunk, preload por intenção                                                                                                                                                                                                           |

**Barreiras automáticas**

| Quando                     | Verificação                                                               |
| -------------------------- | ------------------------------------------------------------------------- |
| `git commit` (pre-commit)  | Bloqueia `.env` real no stage; Biome nos arquivos alterados (lint-staged) |
| `git commit` (commit-msg)  | commitlint: Conventional Commits, linhas ≤ 100 caracteres                 |
| Push / PR (GitHub Actions) | Nenhum `.env` versionado → Biome → typecheck → testes → build             |

---

## 6. Harness de IA

### Modelo e ambiente

|                       |                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------ |
| Agente                | **Claude Code** (app desktop, Windows 11)                                                  |
| Modelo                | **Claude Opus 5.5** (`claude-opus-5-5`)                                                    |
| Ferramentas do agente | Terminal (PowerShell/Git Bash), edição de arquivos, navegador embutido para verificar a UI |
| Arquivo de regras     | [`CLAUDE.md`](CLAUDE.md) na raiz, lido automaticamente pelo Claude Code em toda sessão     |

### O que é o harness aqui

"Harness" é o conjunto de instruções e **verificações automáticas** que mantém o agente
consistente. O princípio usado: **toda regra importante do `CLAUDE.md` tem um verificador
automático**, porque uma instrução em texto pode ser esquecida, mas um hook não deixa passar.

| Regra no `CLAUDE.md`                             | Quem garante                                                                        |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Conventional Commits                             | `commitlint` no hook `commit-msg`                                                   |
| Nunca versionar `.env`                           | `.gitignore` + `scripts/check-env-staged.mjs` (pre-commit e CI)                     |
| PascalCase / camelCase / kebab-case nos arquivos | Biome `useFilenamingConvention`                                                     |
| Export nomeado (default só em páginas)           | Biome `noDefaultExport` com override para `src/pages/`                              |
| Hooks no topo, sem imports não usados, a11y      | Biome (regras recomendadas + `useHookAtTopLevel`)                                   |
| `main` sempre verde                              | GitHub Actions: lint, typecheck, testes, build                                      |
| Lighthouse ≥ 80                                  | `npm run perf:lighthouse` + números registrados em `docs/performance.md`            |
| Camadas (`components` não importa `services`)    | Revisão do agente contra o `CLAUDE.md` (sem verificador automático; ver limitações) |

### Como a IA foi conduzida

1. **Briefing único** com stack de referência, regras de governança e as 6 fases.
2. **Uma fase por vez.** O agente analisava o estado atual, propunha o plano da fase e só
   executava após aprovação humana. Ao fim de cada fase: lint, typecheck, testes, build,
   verificação no navegador e commits; o merge na `main` dependia de novo aval.
3. **Restrições do humano incorporadas como regra:** "sem visual neon de IA" virou a seção
   _Identidade visual_ do `CLAUDE.md` (paleta com um único acento, lista de efeitos proibidos);
   "sem enviar o .env" virou duas barreiras automáticas.
4. **O `CLAUDE.md` evoluiu junto com o código** (commits `docs(harness): …`): a cada fase, os
   padrões novos (rotas, camada de dados, backend, performance) foram registrados para a
   sessão seguinte seguir.
5. **Medir antes de otimizar.** Na Fase 5 o agente criou scripts de medição antes de mudar
   qualquer código, e cada otimização tem número de antes e depois.

### Onde o harness pegou erros de verdade

| Situação                 | O que aconteceu                                                                                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hooks inativos no início | O primeiro commit saiu como "setup inicial" porque o Husky não tinha sido instalado (`npm install <pacote>` não roda o `prepare`). Detectado, hooks ativados, mensagem corrigida; daí em diante o commitlint recusou mensagens fora do padrão. |
| Mensagens longas         | O commitlint recusou commits com linhas de corpo acima de 100 caracteres (duas vezes).                                                                                                                                                         |
| Violação de camadas      | Duas vezes o agente fez componente/página importar `services/`. Revisando contra o `CLAUDE.md`, moveu `GithubApiError` e `BackendError` para `lib/`.                                                                                           |
| Bug pego por teste       | Ao salvar os destaques, a mensagem "Destaques salvos" sumia (o editor era remontado e perdia o estado da mutação). O teste falhou; a mutação subiu para o componente pai.                                                                      |
| Lint de acessibilidade   | Biome barrou SVG sem `<title>`, `var` mal posicionada no script inline e componente declarado dentro de função.                                                                                                                                |
| Medição contaminada      | O Lighthouse local mostrava 1,5 s de bloqueio vindo de um script de 185 kB que o antivírus injetava. O agente isolou a causa e passou a bloquear a URL na medição, registrando as duas versões.                                                |
| Falha de resiliência     | Medições repetidas esgotaram a cota do GitHub e mostraram que o app descartava dados em cache diante de um 403. Virou o padrão stale-if-error, com teste.                                                                                      |

### Decisões em que o agente divergiu do briefing (e registrou o porquê)

- **React Router v8** em vez de v6: é a versão atual, com a mesma API de SPA.
- **`zod/mini`** em vez do Zod completo: −70% no chunk de validação, medido.
- **Uma branch `feature/contact-dashboard`** em vez de duas: formulário e painel compartilham a
  camada de backend.
- **Sem "mock JWT criptografado"**: criptografia no front-end não protege nada; a segurança
  real está no RLS do Supabase.

### Limitações conhecidas

- A regra de camadas é verificada pelo agente, não por ferramenta. Próximo passo:
  `dependency-cruiser` ou regra `noRestrictedImports` no CI.
- O caminho com **Supabase real** está implementado e coberto com respostas simuladas, mas
  depende de criar a conta para teste ponta a ponta.
- O Lighthouse foi medido localmente; falta confirmar em produção com o PageSpeed Insights.

---

## 7. Deploy e configuração de serviços

### Vercel

1. Importe o repositório na Vercel (framework detectado: Vite; build `npm run build`; saída `dist`).
2. Em **Settings → Environment Variables**, cadastre as mesmas variáveis do `.env.example`.
3. O `vercel.json` já cuida do rewrite de SPA, cache imutável de `/assets` e cabeçalhos de
   segurança.

### Supabase (opcional — sem ele, o painel roda em modo demonstração)

1. Crie um projeto e rode, em ordem, os arquivos de `supabase/migrations/` no SQL Editor.
2. Em **Authentication → Users**, crie seu usuário; em **Providers → Email**, desative o
   cadastro público.
3. Torne-o admin: `insert into public.admin_users (user_id) values ('<uuid do usuário>');`
4. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

### E-mail do contato (FormSubmit)

Sem conta nem variável de ambiente. O destino fica em `src/content/contact-inbox.ts`.

1. Envie uma mensagem pelo formulário publicado.
2. Clique em **Activate Form** no e-mail que o FormSubmit manda para a caixa de destino.
3. (Opcional) Troque o e-mail em `contact-inbox.ts` pelo código aleatório que o FormSubmit envia
   depois da ativação, para tirar o endereço do código publicado.

Antes da ativação, as mensagens ficam só no painel.

### Checklist de entrega

- [x] `VITE_GITHUB_USERNAME=sampaiodelvane` no `.env.local` e na Vercel (Production e Preview)
- [x] Descrição e funcionalidades dos 7 projetos da vitrine (`src/content/projects.ts`)
- [x] Deploy na Vercel e links preenchidos no topo deste README
- [x] Web Analytics e Speed Insights ativos no painel da Vercel
- [x] Repositório no GitHub com o CI verde
- [x] Formulário ativado no FormSubmit e testado em produção (e-mail recebido)
- [x] Supabase em produção (projeto em São Paulo, RLS conferido, cadastro público desligado)
