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

---

## Componente 2: Emprestimo

### Descricao

O componente Emprestimo gerencia o registro, devolucao e renovacao de emprestimos de livros da biblioteca.

### Interface IEmprestimo

| Metodo | Descricao |
|--------|-----------|
| `registrarEmprestimo(idLeitor, idLivro)` | Registra um novo emprestimo com prazo de 14 dias |
| `registrarDevolucao(idEmprestimo)` | Registra a devolucao de um livro e atualiza o estoque |
| `renovarEmprestimo(idEmprestimo)` | Renova o emprestimo por mais 14 dias (maximo 2 renovacoes) |
| `visualizarEmprestimosAtivos(idLeitor)` | Lista emprestimos ativos, opcionalmente filtrados por leitor |
| `validarLeitor(idLeitor)` | Valida se o leitor existe e esta ativo |
| `validarPrazo(idEmprestimo)` | Verifica o status do prazo do emprestimo |

### Modelo de Dados

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `id` | BigAutoField | Identificador unico |
| `leitor` | ForeignKey(Leitor) | Leitor que realizou o emprestimo |
| `livro` | ForeignKey(Livro) | Livro emprestado |
| `data_emprestimo` | DateTimeField | Data do emprestimo (automatico) |
| `data_devolucao` | DateTimeField | Data da devolucao (null se nao devolvido) |
| `data_limite` | DateTimeField | Data limite para devolucao |
| `renovacoes` | PositiveIntegerField | Numero de renovacoes realizadas |
| `status` | CharField | Status: ativo, devolvido, atrasado, renovado |

### Endpoints da API

| Metodo | Rota | Descricao |
|--------|------|-----------|
| `POST` | `/api/emprestimos/` | Registrar novo emprestimo |
| `GET` | `/api/emprestimos/` | Listar emprestimos (filtros: id_leitor, ativos) |
| `GET` | `/api/emprestimos/{id}` | Buscar emprestimo por ID |
| `POST` | `/api/emprestimos/{id}/devolucao` | Registrar devolucao |
| `POST` | `/api/emprestimos/{id}/renovacao` | Renovar emprestimo |
| `GET` | `/api/emprestimos/{id}/prazo` | Verificar prazo do emprestimo |

### Regras de Negocio

- Prazo padrao de emprestimo: **14 dias**
- Maximo de renovacoes: **2 vezes**
- Leitor deve estar **ativo** para realizar emprestimo
- Livro deve ter **estoque disponivel**
- Leitor nao pode ter emprestimo ativo duplicado do mesmo livro
- Devolucao atualiza estoque do livro automaticamente

### Paginas do Frontend

- **Lista de Emprestimos** (`/emprestimos`): Tabela com status, acoes de devolucao e renovacao, filtro por ativos
- **Novo Emprestimo** (`/emprestimos/novo`): Formulario com selecao de leitor e livro
