# Bibliomania - Sistema de Gestao de Biblioteca

Sistema de gestao de biblioteca desenvolvido com Django + FastAPI (backend) e React (frontend).

## Arquitetura

- **Backend**: Python com Django (ORM/Models) + FastAPI (API REST)
- **Frontend**: React + TypeScript + Tailwind CSS
- **Banco de Dados**: SQLite (local) / Supabase (producao - a configurar)
- **Padrao**: MVC (Model-View-Controller)

## Como Executar Localmente

### Pre-requisitos

- Python 3.12+
- Node.js 18+
- Poetry

### Backend

```bash
cd bibliomania-backend
poetry install
poetry run python manage.py migrate
poetry run fastapi dev app/main.py --port 8000
```

O backend estara disponivel em `http://localhost:8000`.

### Frontend (desenvolvimento)

```bash
cd bibliomania-frontend
npm install
npm run dev
```

O frontend estara disponivel em `http://localhost:5173`.

### Aplicacao unificada

O backend tambem serve o frontend compilado. Para usar:

```bash
cd bibliomania-frontend
npm run build
cp -r dist ../bibliomania-backend/static
cd ../bibliomania-backend
poetry run fastapi dev app/main.py --port 8000
```

Acesse `http://localhost:8000` para usar a aplicacao completa.

---

## Componente 1: Leitor

### Descricao

O componente Leitor gerencia o cadastro e o historico de leitores da biblioteca.

### Interface ILeitor

| Metodo | Descricao |
|--------|-----------|
| `cadastrarLeitor(dadosLeitor)` | Cadastra um novo leitor com nome, email, telefone e endereco |
| `atualizarLeitor(idLeitor, dadosLeitor)` | Atualiza os dados de um leitor existente |
| `listarLeitores()` | Lista todos os leitores cadastrados |
| `acessarHistoricoLeitor(idLeitor)` | Exibe o perfil do leitor e seu historico de emprestimos |

### Modelo de Dados

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `id` | BigAutoField | Identificador unico |
| `nome` | CharField(200) | Nome completo do leitor |
| `email` | EmailField | Email unico do leitor |
| `telefone` | CharField(20) | Telefone (opcional) |
| `endereco` | TextField | Endereco (opcional) |
| `data_cadastro` | DateTimeField | Data de cadastro (automatico) |
| `ativo` | BooleanField | Status do leitor |

### Endpoints da API

| Metodo | Rota | Descricao |
|--------|------|-----------|
| `POST` | `/api/leitores/` | Cadastrar novo leitor |
| `GET` | `/api/leitores/` | Listar todos os leitores |
| `GET` | `/api/leitores/{id}` | Buscar leitor por ID |
| `PUT` | `/api/leitores/{id}` | Atualizar leitor |
| `GET` | `/api/leitores/{id}/historico` | Historico do leitor |

### Paginas do Frontend

- **Lista de Leitores** (`/leitores`): Tabela com busca, status e acoes
- **Novo Leitor** (`/leitores/novo`): Formulario de cadastro
- **Editar Leitor** (`/leitores/{id}/editar`): Formulario de edicao
- **Historico** (`/leitores/{id}/historico`): Perfil e historico de emprestimos
