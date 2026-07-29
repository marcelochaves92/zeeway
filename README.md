# Zeeway — Painel de Demandas de Produto

Aplicação web full-stack para registrar, priorizar e acompanhar demandas de produto.

A prioridade de cada demanda é calculada no servidor pela fórmula:

```
Prioridade = (Impacto × 2) + Urgência
```

Demandas com maior pontuação aparecem primeiro na listagem.

## Tecnologias

| Camada      | Stack                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| Frontend    | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui |
| Backend     | Python 3.13, FastAPI, SQLAlchemy, Pydantic                             |
| Banco       | SQLite (arquivo persistido em volume Docker)                           |
| Infra local | Docker Compose                                                         |

## Arquitetura

Monólito em dois processos (frontend + API), sem microsserviços:

```
Browser → Next.js (:3000) → FastAPI (:8000) → SQLite
```

- Regras de negócio (prioridade, validações, filtros) ficam no backend.
- O frontend consome a API REST, trata loading/erro/vazio e oferece formulário + filtros.
- Documentação automática da API: [http://localhost:8000/docs](http://localhost:8000/docs)

## Instalação e execução

### Opção A — Docker Compose (recomendado)

Pré-requisitos: Docker e Docker Compose.

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- API / Swagger: http://localhost:8000/docs

### Opção B — Local (desenvolvimento)

#### Backend

```bash
cd backend
python3.13 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
mkdir -p data
uvicorn app.main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend
cp .env.example .env.local   # se ainda não existir
npm install
npm run dev
```

Abra http://localhost:3000

### Testes do backend

```bash
cd backend
source .venv/bin/activate
pytest -v
```

## Funcionalidades

- Listagem ordenada por prioridade (desc)
- Cadastro com validação front e back
- Atualização de status (Pendente, Em andamento, Concluída, Cancelada)
- Filtros por status, solicitante e impacto
- Busca por título/descrição
- Paginação
- Resumo: total, pendentes, em andamento, concluídas
- Remoção de demanda com confirmação

## Decisões técnicas relevantes

1. **SQLite** — zero configuração, adequado ao escopo do desafio; volume Docker garante persistência.
2. **FastAPI** — validação com Pydantic, docs OpenAPI nativas e API clara para o frontend.
3. **Prioridade persistida** — calculada e armazenada no servidor ao criar/atualizar, permitindo ordenação eficiente.
4. **Next.js 16** — Active LTS; App Router + TypeScript; UI com shadcn/ui para entregar UX sólida sem reinventar componentes.
5. **CORS** liberado para `localhost:3000` — sem autenticação, conforme o enunciado.

## Limitações conhecidas

- Sem autenticação/autorização.
- SQLite não é ideal para alta concorrência de escrita.
- Sem histórico de alterações de status.
- Filtro de solicitante e busca usam debounce no cliente; a listagem completa depende da API estar disponível.

## Melhorias com mais tempo

- Autenticação e papéis (PM, engenharia, stakeholder)
- Histórico de mudanças de status
- Ordenação configurável na UI
- Atualização otimista mais ampla
- Testes de frontend (Playwright/RTL)
- Deploy (ex.: Vercel + API em container)
- Exportação CSV / notificações

### Como seria o backend em Elixir

Uma versão equivalente usaria **Phoenix** + **Ecto** + **PostgreSQL** (ou SQLite via Ecto):

- Context `Demands` concentraria a regra `priority = impact * 2 + urgency`
- Schemas Ecto com `changeset` para validação
- Controllers/JSON API espelhando os mesmos endpoints REST
- Testes `ExUnit` para a fórmula e para o context

Elixir traria concorrência OTP e supervision trees, mas aumentaria o setup para um desafio de 1 dia — por isso Python/FastAPI foi a escolha pragmática.

## Ferramentas de IA utilizadas

**Quais ferramentas foram utilizadas**  
Cursor

**Em quais partes do desenvolvimento elas ajudaram**  
Na revisão pontual de decisões técnicas e boas práticas: organização do projeto, validações, tratamento de erros e estrutura da API e do frontend.

**Como o código foi revisado ou validado**  
Usei o Cursor para questionar e cruzar essas decisões com boas práticas. A validação final foi minha: conferência com a documentação das libs, execução dos testes do backend (`pytest`), build do frontend e verificação das regras de negócio (principalmente o cálculo de prioridade) de ponta a ponta.

## Tempo aproximado dedicado

~4–6 horas (planejamento, implementação, testes e documentação).

## Estrutura do repositório

```
zeeway/
├── backend/          # FastAPI + SQLite
├── frontend/         # Next.js 16
├── docker-compose.yml
└── README.md
```
