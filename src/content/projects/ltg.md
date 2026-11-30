# LTG Representações — Omnichannel Commerce Platform (CRM, POS & Storefront)

[English](#english) | [Português (BR)](#portugues-br)

---

<a id="english"></a>

## English

Full-stack omnichannel B2B & B2C commerce platform built for **LTG Representações** (Since 2022). It unifies an e-commerce storefront, a back-office CRM with counter POS, marketplace integrations, real-time analytics, and automated customer communication on top of a single centralized inventory and order engine.

### Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Frontend Applications"]
        Store["Storefront - Next.js 15 (:3000)"]
        CRM["CRM & POS - React 19 / Vite (:5173)"]
    end

    subgraph Core["LTG.Api - .NET 10 Clean Architecture (:5121)"]
        API["LTG.Api (REST Controllers, JWT/RBAC, Rate Limiting, Health Checks)"]
        Hub["SignalR Hub (/hubs/dashboard)"]
        App["LTG.Application (DTOs, Interfaces, Business Rules)"]
        Domain["LTG.Domain (Entities, Enums, Domain Events)"]
        Infra["LTG.Infrastructure (EF Core, Connectors, SMTP, Security)"]
        Workers["Background Workers (MarketplaceSyncWorker, MercadoPagoSyncWorker, DbInitializer)"]

        API --> App
        Hub --> App
        Workers --> App
        App --> Domain
        Infra --> App
        Infra --> Domain
    end

    subgraph Data["Persistence & Distributed Cache"]
        PG["PostgreSQL 16 (:5432 - EF Core / Npgsql, Row Locks)"]
        Redis["Redis 7 (:6379 - Catalog Cache & Distributed Locks)"]
    end

    subgraph External["External Services"]
        MP["Mercado Pago (Pix / Card / Boleto + Webhooks)"]
        ML["Mercado Livre (OAuth + Webhooks + Sync)"]
        Shopee["Shopee (OAuth + Webhooks + Sync)"]
        Gmail["Gmail SMTP (Encrypted Credentials via Data Protection)"]
    end

    Store -->|"HTTPS / REST"| API
    CRM -->|"HTTPS / REST + Bearer JWT"| API
    CRM <-->|"WebSocket (Real-Time KPIs & Orders)"| Hub

    Infra -->|"SQL + SELECT FOR UPDATE"| PG
    Infra -->|"Cache & Locks"| Redis

    Infra <-->|"Checkout & Webhooks"| MP
    Infra <-->|"OAuth & Listings/Orders"| ML
    Infra <-->|"OAuth & Listings/Orders"| Shopee
    Infra -->|"SMTP STARTTLS (587)"| Gmail
```

### Project Scope

#### 1. Identity, Authentication & RBAC
- JWT Access Token (15 min) + `HttpOnly` Refresh Token rotation (7 days).
- Granular permission-based authorization (`Admin`, `Staff`, custom roles) and strict separation of `Customer` accounts from the CRM back-office.
- Cross-tab session refresh locking on the CRM frontend.

#### 2. Centralized Catalog & Atomic Inventory
- Hierarchical category tree, products with variants, multiple product gallery images (`ProductImage`), featured/best-seller/new-arrival flags, and BRL cost/sale pricing.
- Single source of truth for inventory across Storefront, POS, Mercado Livre, and Shopee using PostgreSQL row-level locking (`SELECT ... FOR UPDATE`) to prevent overselling under concurrent checkouts.
- Low-stock thresholds, inventory movement audit trail, and automatic Redis catalog cache invalidation.

#### 3. B2B & B2C Customers
- Unified support for Individuals (`PF` with CPF) and Companies (`PJ` with CNPJ and State Registration / IE).
- Structured shipping addresses with CEP lookup, WhatsApp/mobile number, and commercial phone.

#### 4. Online Storefront (`storefront/`)
- Server-rendered storefront (Next.js App Router with SSR/ISR) featuring highlights, category browsing, search, price/sort filters, product image gallery, and CEP shipping calculator.
- Hybrid shopping cart (anonymous session cookie merged automatically upon customer login).
- Checkout integrated with Mercado Pago (Pix, Credit Card, Boleto) plus webhook verification and background payment sync.
- Customer self-service portal (`/minha-conta`) for order tracking, profile/address management, and newsletter opt-in/opt-out.
- Institutional pages, verified product reviews, floating WhatsApp shortcut, Contact Us form, and LGPD-compliant newsletter unsubscribe page (`/newsletter/cancelar`).

#### 5. Order Lifecycle & Counter POS (`crm/`)
- Clear separation between **Payment Status** (`Pending`, `Paid`, `Failed`, `Refunded`) and **Logistics Status** (`Novo Pedido`, `Em Separação`, `Enviado`, `Entregue`, `Cancelado`).
- Integrated counter POS (`PDV`) in the CRM that records in-person sales directly with `Entregue` logistics status and immediate stock deduction.

#### 6. Omnichannel Marketplaces
- OAuth connectors and `ChannelListing` mapping for **Mercado Livre** and **Shopee**.
- Incoming webhook receivers and `MarketplaceSyncWorker` protected by Redis distributed locks, alongside manual synchronization triggers in the CRM.

#### 7. Real-Time Analytics Dashboard
- Live KPI cards, daily revenue evolution by sales channel, channel mix breakdown, B2B vs. B2C split, top-selling products, geographic ranking by state/city, abandoned cart metrics, and CSV export.
- Real-time dashboard push updates over SignalR (`/hubs/dashboard`).

#### 8. Customer Support & Communications
- CRM **Contact Us** inbox (`/messages`) to triage inquiries and reply directly via **Gmail SMTP**.
- SMTP credentials and sender identity configurable via CRM Settings (`system_settings`), encrypted at rest with **ASP.NET Core Data Protection** (`IDataProtectionProvider`) and verifiable via an in-UI SMTP connection test.
- LGPD newsletter subscriber management and CSV export.

#### 9. Production Hardening & Dev Tooling
- Liveness/readiness health endpoints (`/health/live`, `/health/ready`), Serilog structured logging (Console + daily rolling files), Brotli/Gzip response compression, forwarded headers support, and native ASP.NET Core rate limiting.
- Production deployment stack (`docker-compose.prod.yml`, Nginx config in `crm/nginx.conf`, and `docs/deploy-guide.md`).
- Catalog scraper (`scripts/scrape-tray-catalog.mjs`) and `Development`-restricted load-testing endpoints (`DevLoadTestController` at `/api/dev/load-test/*`) for seeding real catalog data and simulating concurrent multi-channel traffic.

#### Repository Structure

```text
ltg/
├── src/
│   └── api/
│       ├── LTG.Domain/          # Core entities, enums, domain rules
│       ├── LTG.Application/     # Use-case interfaces, DTOs, validators
│       ├── LTG.Infrastructure/  # EF Core (Npgsql), Redis, Marketplaces, SMTP, Workers
│       ├── LTG.Api/             # REST Controllers, SignalR Hub, Auth, Health Checks
│       ├── LTG.Tests/           # Unit & domain tests (xUnit + FluentAssertions)
│       └── Dockerfile           # Multi-stage .NET 10 API image
├── crm/                         # React 19 + Vite + Tailwind 4 CRM & POS SPA
├── storefront/                  # Next.js 15 + React 19 + Tailwind 4 Storefront
├── scripts/                     # Catalog scraper (scrape-tray-catalog.mjs) & seed-data/
├── docs/                        # Specifications & deployment guide (deploy-guide.md)
├── .env.example                 # Unified environment variables template (dev & prod)
├── docker-compose.yml           # Local dev infrastructure (PostgreSQL 16 + Redis 7)
└── docker-compose.prod.yml      # Full production stack (Postgres, Redis, API, CRM, Storefront)
```

### Tech Stack

| Layer | Technologies & Verified Versions |
| :--- | :--- |
| **Backend (`src/api/`)** | `.NET 10` (`net10.0`), ASP.NET Core Web API, Clean Architecture, EF Core `10.0.11`, Npgsql `10.0.3`, `EFCore.NamingConventions` `10.0.1`, ASP.NET Core Identity `10.0.11`, JWT Bearer `10.0.12`, ASP.NET Core SignalR, ASP.NET Core Data Protection, `StackExchangeRedis` `10.0.11`, Serilog `10.0.0`, Swashbuckle/Swagger `10.2.3`, HealthChecks (`NpgSql` / `Redis` `9.0.0`), xUnit `2.9.3`, FluentAssertions `8.10.0`, Moq `4.20.72` |
| **CRM & POS (`crm/`)** | React `19`, TypeScript `5.7`, Vite `6.2`, Tailwind CSS `4.0`, Radix UI, React Router `7.2`, TanStack React Query `5.66`, Axios `1.8`, Recharts `3.11`, `@microsoft/signalr` `11.0`, Lucide React, Sonner |
| **Storefront (`storefront/`)** | Next.js `15.2` (App Router, SSR/ISR, standalone output), React `19`, TypeScript `5.7`, Tailwind CSS `4.0`, `@mercadopago/sdk-react` `1.1`, Lucide React |
| **Infrastructure & Tooling** | Docker & Docker Compose, PostgreSQL `16` (`postgres:16-alpine`), Redis `7` (`redis:7-alpine`), Nginx, Node.js (`scripts/scrape-tray-catalog.mjs`) |

### How to Run in Development (`dev`)

#### Prerequisites
- **Docker** (Docker Desktop or Docker Engine with Compose v2)
- **.NET 10 SDK** (required if running the API or unit tests directly on the host)
- **Node.js 20+** and **npm**

#### 1. Configure Environment & Start Infrastructure (PostgreSQL 16 & Redis 7)
From the repository root, create your local `.env` from the unified template (never commit `.env`):

```bash
cp .env.example .env
docker compose up -d
```

This starts:
- `ltg-postgres` on `localhost:5432` (database `<POSTGRES_DB>`, user `<POSTGRES_USER>`, and password `<POSTGRES_PASSWORD>` configured in `.env`)
- `ltg-redis` on `localhost:6379` (AOF persistence enabled)

#### 2. Run the Backend API (`http://localhost:5121`)

**Option A — Run on host with .NET CLI:**

```bash
dotnet run --project src/api/LTG.Api
```

In `Development` mode, `DbInitializer` automatically applies pending EF Core migrations and seeds default roles, permissions, sales channels, and the initial admin user.

**Option B — Run in Docker on `ltg_ltg-network` (recommended on restricted Windows environments):**

```bash
docker build -f src/api/Dockerfile -t ltg-api:dev src/api
docker run -d --name ltg-api-dev --network ltg_ltg-network -p 5121:8080 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  -e ConnectionStrings__PostgreSQL="Host=ltg-postgres;Port=5432;Database=<POSTGRES_DB>;Username=<POSTGRES_USER>;Password=<POSTGRES_PASSWORD>" \
  -e Redis__ConnectionString="ltg-redis:6379" \
  -v "$(pwd)/scripts/seed-data:/app/seed-data:ro" \
  ltg-api:dev
```

*(Illustrative connection string — replace `<POSTGRES_DB>`, `<POSTGRES_USER>`, and `<POSTGRES_PASSWORD>` with the values configured in your `.env` file. In PowerShell, replace `$(pwd)` with `${PWD}`.)*

#### 3. Run the CRM (`http://localhost:5173`)

```bash
cd crm
npm install
npm run dev
```

By default, Vite listens on port `5173` (`strictPort: true`) and connects to `http://localhost:5121` (overridable via `VITE_API_URL`).

#### 4. Run the Storefront (`http://localhost:3000`)

```bash
cd storefront
npm install
npm run dev
```

Next.js runs on port `3000` and points to `http://localhost:5121` by default (overridable via `NEXT_PUBLIC_API_URL` and `API_URL`).

#### Local Endpoints & Default Credentials

| Service | URL | Notes / Default Credentials |
| :--- | :--- | :--- |
| **Storefront** | `http://localhost:3000` | Public e-commerce storefront & customer portal (`/minha-conta`) |
| **CRM & POS** | `http://localhost:5173` | Admin login: `admin@ltg.com.br` / `Ltg@Admin2026` |
| **API Swagger** | `http://localhost:5121/swagger` | Enabled in `Development` |
| **Health Checks** | `http://localhost:5121/health/live` | Also `/health/ready` (checks PostgreSQL & Redis) |
| **SignalR Hub** | `http://localhost:5121/hubs/dashboard` | Real-time KPI & order updates |

#### Running Tests & Production Builds

```bash
# Backend unit tests
dotnet test src/api/LTG.Tests

# Frontend type-check & production build
cd crm && npm run build
cd ../storefront && npm run build
```

#### Optional: Real Catalog Import & Dev Load Test (`Development` only)
1. *(Optional)* Re-extract catalog products and images into `scripts/seed-data/`:
   ```bash
   node scripts/scrape-tray-catalog.mjs
   ```
2. Authenticate as `Admin` against `/api/auth/login` and invoke the `Development`-only endpoints:
   - `POST /api/dev/load-test/import-catalog` — imports categories, products, variants, and images from `scripts/seed-data/ltg-produtos.json`.
   - `POST /api/dev/load-test/run` — generates realistic B2B/B2C customers, concurrent orders across Site, POS, Mercado Livre, and Shopee, abandoned carts, contact messages, and newsletter subscriptions.

For production deployment instructions, see [`docs/deploy-guide.md`](docs/deploy-guide.md) and [`docker-compose.prod.yml`](docker-compose.prod.yml).

---

<a id="portugues-br"></a>

## Português (BR)

Plataforma omnichannel full-stack para comércio B2B e B2C desenvolvida para a **LTG Representações** (Desde 2022). Unifica loja virtual, CRM administrativo com PDV de balcão, integrações com marketplaces, dashboard analítico em tempo real e comunicação com clientes sobre um núcleo centralizado de estoque e pedidos.

### Diagrama de Arquitetura

```mermaid
flowchart TB
    subgraph Clients["Aplicações Frontend"]
        Store["Storefront - Next.js 15 (:3000)"]
        CRM["CRM & PDV - React 19 / Vite (:5173)"]
    end

    subgraph Core["LTG.Api - .NET 10 Clean Architecture (:5121)"]
        API["LTG.Api (Controllers REST, JWT/RBAC, Rate Limiting, Health Checks)"]
        Hub["SignalR Hub (/hubs/dashboard)"]
        App["LTG.Application (DTOs, Interfaces, Regras de Negócio)"]
        Domain["LTG.Domain (Entidades, Enums, Eventos de Domínio)"]
        Infra["LTG.Infrastructure (EF Core, Conectores, SMTP, Segurança)"]
        Workers["Background Workers (MarketplaceSyncWorker, MercadoPagoSyncWorker, DbInitializer)"]

        API --> App
        Hub --> App
        Workers --> App
        App --> Domain
        Infra --> App
        Infra --> Domain
    end

    subgraph Data["Persistência & Cache Distribuído"]
        PG["PostgreSQL 16 (:5432 - EF Core / Npgsql, Row Locks)"]
        Redis["Redis 7 (:6379 - Cache de Catálogo & Distributed Locks)"]
    end

    subgraph External["Serviços Externos"]
        MP["Mercado Pago (Pix / Cartão / Boleto + Webhooks)"]
        ML["Mercado Livre (OAuth + Webhooks + Sync)"]
        Shopee["Shopee (OAuth + Webhooks + Sync)"]
        Gmail["Gmail SMTP (Credenciais Criptografadas via Data Protection)"]
    end

    Store -->|"HTTPS / REST"| API
    CRM -->|"HTTPS / REST + Bearer JWT"| API
    CRM <-->|"WebSocket (KPIs & Pedidos em Tempo Real)"| Hub

    Infra -->|"SQL + SELECT FOR UPDATE"| PG
    Infra -->|"Cache & Locks"| Redis

    Infra <-->|"Checkout & Webhooks"| MP
    Infra <-->|"OAuth & Anúncios/Pedidos"| ML
    Infra <-->|"OAuth & Anúncios/Pedidos"| Shopee
    Infra -->|"SMTP STARTTLS (587)"| Gmail
```

### Escopo do Projeto

#### 1. Identidade, Autenticação e RBAC
- Autenticação com JWT Access Token (15 min) e rotação de Refresh Token em cookie `HttpOnly` (7 dias).
- Autorização granular baseada em permissões (`Admin`, `Staff`, perfis customizados) com isolamento estrito para que contas `Customer` não acessem o CRM.
- Controle de concorrência entre abas no refresh de sessão do CRM.

#### 2. Catálogo Centralizado e Estoque Atômico
- Árvore hierárquica de categorias, produtos com variantes, galeria de múltiplas imagens (`ProductImage`), sinalização de destaques/mais vendidos/lançamentos e preços de custo/venda em BRL.
- Fonte única de verdade para estoque entre Loja Virtual, PDV, Mercado Livre e Shopee, utilizando bloqueio em nível de linha no PostgreSQL (`SELECT ... FOR UPDATE`) para evitar venda duplicada em checkouts concorrentes.
- Alertas de estoque mínimo, trilha de movimentações e invalidação automática de cache no Redis.

#### 3. Clientes B2B e B2C
- Cadastro completo para Pessoa Física (`PF` com CPF) e Pessoa Jurídica (`PJ` com CNPJ e Inscrição Estadual).
- Endereços estruturados com consulta de CEP, Celular/WhatsApp e Telefone Comercial.

#### 4. Loja Virtual (`storefront/`)
- Storefront renderizado em servidor (Next.js App Router com SSR/ISR) com vitrines (Destaques, Mais Vendidos, Lançamentos), busca, filtros de preço/ordenação, galeria de imagens e simulador de frete por CEP.
- Carrinho híbrido (sessão anônima via cookie mesclada automaticamente ao login do cliente).
- Checkout integrado ao Mercado Pago (Pix, Cartão de Crédito e Boleto) com validação de webhooks e worker de sincronização de pagamento.
- Área do cliente (`/minha-conta`) para acompanhamento de pedidos, gestão de dados/endereços e opt-in/opt-out de newsletter.
- Páginas institucionais, avaliações de produtos, botão flutuante de WhatsApp, formulário Fale Conosco e página de descadastro LGPD (`/newsletter/cancelar`).

#### 5. Gestão de Pedidos e PDV Balcão (`crm/`)
- Separação explícita entre **Status de Pagamento** (`Pending`, `Paid`, `Failed`, `Refunded`) e **Status Logístico** (`Novo Pedido`, `Em Separação`, `Enviado`, `Entregue`, `Cancelado`).
- PDV presencial integrado ao CRM registrando vendas de balcão diretamente com status logístico `Entregue` e baixa imediata no estoque.

#### 6. Integrações Omnichannel (Marketplaces)
- Conectores OAuth e mapeamento `ChannelListing` para **Mercado Livre** e **Shopee**.
- Recepção de webhooks e `MarketplaceSyncWorker` coordenado com distributed locks no Redis, além de botões de sincronização manual no CRM.

#### 7. Dashboard Analítico em Tempo Real
- Indicadores de desempenho (KPIs), evolução diária por canal, mix por canal de venda, comparativo B2B vs. B2C, top produtos, ranking de estados/cidades, métricas de carrinhos abandonados e exportação CSV.
- Atualizações automáticas em tempo real no navegador via SignalR (`/hubs/dashboard`).

#### 8. Atendimento ao Cliente e Comunicações
- Caixa de entrada **Fale Conosco** no CRM (`/messages`) para leitura de mensagens e resposta direta por **Gmail SMTP**.
- Configuração de credenciais SMTP e remetente diretamente pela interface do CRM (`system_settings`), protegidas em repouso com **ASP.NET Core Data Protection** (`IDataProtectionProvider`) e testáveis via botão de diagnóstico na UI.
- Gestão e exportação CSV de inscritos da Newsletter em conformidade com a LGPD.

#### 9. Robustez de Produção e Ferramentas Dev
- Endpoints de saúde (`/health/live`, `/health/ready`), logging estruturado com Serilog (Console + arquivos diários), compressão Brotli/Gzip, suporte a `ForwardedHeaders` (Nginx) e Rate Limiting nativo do ASP.NET Core.
- Empacotamento completo de produção (`docker-compose.prod.yml`, configuração Nginx em `crm/nginx.conf` e guia `docs/deploy-guide.md`).
- Script extrator de catálogo (`scripts/scrape-tray-catalog.mjs`) e `DevLoadTestController` restrito ao ambiente `Development` (`/api/dev/load-test/*`) para importação do catálogo real e simulação de carga concorrente multicanal.

#### Estrutura do Repositório

```text
ltg/
├── src/
│   └── api/
│       ├── LTG.Domain/          # Entidades centrais, enums e regras de domínio
│       ├── LTG.Application/     # Interfaces de casos de uso, DTOs e validações
│       ├── LTG.Infrastructure/  # EF Core (Npgsql), Redis, Marketplaces, SMTP e Workers
│       ├── LTG.Api/             # Controllers REST, Hub SignalR, Auth e Health Checks
│       ├── LTG.Tests/           # Testes unitários e de domínio (xUnit + FluentAssertions)
│       └── Dockerfile           # Imagem multi-stage da API .NET 10
├── crm/                         # SPA CRM & PDV em React 19 + Vite + Tailwind 4
├── storefront/                  # Loja Virtual em Next.js 15 + React 19 + Tailwind 4
├── scripts/                     # Extrator de catálogo (scrape-tray-catalog.mjs) e seed-data/
├── docs/                        # Especificações técnicas e guia de deploy (deploy-guide.md)
├── .env.example                 # Modelo unificado de variáveis de ambiente (dev e produção)
├── docker-compose.yml           # Infraestrutura local de desenvolvimento (PostgreSQL 16 + Redis 7)
└── docker-compose.prod.yml      # Stack completa de produção (Postgres, Redis, API, CRM, Storefront)
```

### Stack Utilizada

| Camada | Tecnologias e Versões Verificadas |
| :--- | :--- |
| **Backend (`src/api/`)** | `.NET 10` (`net10.0`), ASP.NET Core Web API, Clean Architecture, EF Core `10.0.11`, Npgsql `10.0.3`, `EFCore.NamingConventions` `10.0.1`, ASP.NET Core Identity `10.0.11`, JWT Bearer `10.0.12`, ASP.NET Core SignalR, ASP.NET Core Data Protection, `StackExchangeRedis` `10.0.11`, Serilog `10.0.0`, Swashbuckle/Swagger `10.2.3`, HealthChecks (`NpgSql` / `Redis` `9.0.0`), xUnit `2.9.3`, FluentAssertions `8.10.0`, Moq `4.20.72` |
| **CRM & PDV (`crm/`)** | React `19`, TypeScript `5.7`, Vite `6.2`, Tailwind CSS `4.0`, Radix UI, React Router `7.2`, TanStack React Query `5.66`, Axios `1.8`, Recharts `3.11`, `@microsoft/signalr` `11.0`, Lucide React, Sonner |
| **Storefront (`storefront/`)** | Next.js `15.2` (App Router, SSR/ISR, standalone output), React `19`, TypeScript `5.7`, Tailwind CSS `4.0`, `@mercadopago/sdk-react` `1.1`, Lucide React |
| **Infraestrutura & Ferramentas** | Docker & Docker Compose, PostgreSQL `16` (`postgres:16-alpine`), Redis `7` (`redis:7-alpine`), Nginx, Node.js (`scripts/scrape-tray-catalog.mjs`) |

### Como Executar em Desenvolvimento (`dev`)

#### Pré-requisitos
- **Docker** (Docker Desktop ou Docker Engine com Compose v2)
- **.NET 10 SDK** (necessário para rodar a API ou os testes diretamente no host)
- **Node.js 20+** e **npm**

#### 1. Configurar Ambiente e Subir Infraestrutura (PostgreSQL 16 e Redis 7)
Na raiz do repositório, crie o seu `.env` local a partir do modelo unificado (nunca versione o `.env`):

```bash
cp .env.example .env
docker compose up -d
```

Serviços iniciados:
- `ltg-postgres` na porta `5432` (banco `<POSTGRES_DB>`, usuário `<POSTGRES_USER>` e senha `<POSTGRES_PASSWORD>` definidos no `.env`)
- `ltg-redis` na porta `6379` (persistência AOF habilitada)

#### 2. Executar a API Backend (`http://localhost:5121`)

**Opção A — Executar no host via .NET CLI:**

```bash
dotnet run --project src/api/LTG.Api
```

Em ambiente `Development`, o `DbInitializer` aplica automaticamente as migrations do EF Core e realiza o seed de perfis, permissões, canais de venda e do usuário administrador inicial.

**Opção B — Executar via Docker na rede `ltg_ltg-network` (recomendado em ambientes Windows com restrição de execução):**

```bash
docker build -f src/api/Dockerfile -t ltg-api:dev src/api
docker run -d --name ltg-api-dev --network ltg_ltg-network -p 5121:8080 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  -e ConnectionStrings__PostgreSQL="Host=ltg-postgres;Port=5432;Database=<POSTGRES_DB>;Username=<POSTGRES_USER>;Password=<POSTGRES_PASSWORD>" \
  -e Redis__ConnectionString="ltg-redis:6379" \
  -v "$(pwd)/scripts/seed-data:/app/seed-data:ro" \
  ltg-api:dev
```

*(Connection string meramente ilustrativa — substitua `<POSTGRES_DB>`, `<POSTGRES_USER>` e `<POSTGRES_PASSWORD>` pelos valores configurados no seu `.env`. No PowerShell, substitua `$(pwd)` por `${PWD}`.)*

#### 3. Executar o CRM (`http://localhost:5173`)

```bash
cd crm
npm install
npm run dev
```

Por padrão, o Vite sobe na porta `5173` (`strictPort: true`) apontando para `http://localhost:5121` (configurável via `VITE_API_URL`).

#### 4. Executar o Storefront (`http://localhost:3000`)

```bash
cd storefront
npm install
npm run dev
```

O Next.js sobe na porta `3000` apontando para `http://localhost:5121` por padrão (configurável via `NEXT_PUBLIC_API_URL` e `API_URL`).

#### URLs Locais e Credenciais Iniciais

| Serviço | URL | Observações / Credenciais Padrão |
| :--- | :--- | :--- |
| **Storefront** | `http://localhost:3000` | Loja virtual pública e área do cliente (`/minha-conta`) |
| **CRM & PDV** | `http://localhost:5173` | Login Admin: `admin@ltg.com.br` / `Ltg@Admin2026` |
| **API Swagger** | `http://localhost:5121/swagger` | Disponível em ambiente `Development` |
| **Health Checks** | `http://localhost:5121/health/live` | Também `/health/ready` (valida PostgreSQL e Redis) |
| **SignalR Hub** | `http://localhost:5121/hubs/dashboard` | Atualizações em tempo real de KPIs e pedidos |

#### Executar Testes e Builds

```bash
# Testes unitários do backend
dotnet test src/api/LTG.Tests

# Type-check e build de produção dos frontends
cd crm && npm run build
cd ../storefront && npm run build
```

#### Opcional: Carga de Catálogo Real e Teste de Carga (`Development`)
1. *(Opcional)* Re-extrair produtos e imagens para `scripts/seed-data/`:
   ```bash
   node scripts/scrape-tray-catalog.mjs
   ```
2. Autenticar como `Admin` em `/api/auth/login` e chamar os endpoints restritos a `Development`:
   - `POST /api/dev/load-test/import-catalog` — importa categorias, produtos, variantes e imagens a partir de `scripts/seed-data/ltg-produtos.json`.
   - `POST /api/dev/load-test/run` — popula clientes B2B/B2C, pedidos concorrentes (Site, PDV, Mercado Livre e Shopee), carrinhos abandonados, mensagens de contato e inscritos na newsletter.

Para instruções de publicação em produção, consulte [`docs/deploy-guide.md`](docs/deploy-guide.md) e [`docker-compose.prod.yml`](docker-compose.prod.yml).
