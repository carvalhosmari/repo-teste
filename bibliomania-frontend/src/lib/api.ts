import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

export interface Leitor {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  endereco: string;
  data_cadastro: string;
  ativo: boolean;
}

export interface LeitorCreate {
  nome: string;
  email: string;
  telefone?: string;
  endereco?: string;
}

export interface LeitorUpdate {
  nome?: string;
  email?: string;
  telefone?: string;
  endereco?: string;
  ativo?: boolean;
}

export interface EmprestimoHistorico {
  id: number;
  livro_titulo: string;
  data_emprestimo: string;
  data_devolucao: string | null;
  data_limite: string;
  status: string;
}

export interface LeitorHistorico {
  leitor: Leitor;
  emprestimos: EmprestimoHistorico[];
}

export interface Livro {
  id: number;
  titulo: string;
  autor: string;
  isbn: string;
  editora: string;
  ano_publicacao: string;
  estoque: number;
}

export interface Emprestimo {
  id: number;
  leitor_id: number;
  leitor_nome: string;
  livro_id: number;
  livro_titulo: string;
  data_emprestimo: string;
  data_devolucao: string | null;
  data_limite: string;
  renovacoes: number;
  status: string;
}

export interface PrazoInfo {
  id: number;
  atrasado: boolean;
  dias_restantes: number;
  data_limite: string;
}

export const leitorApi = {
  listar: () => api.get<Leitor[]>("/api/leitores/"),
  buscar: (id: number) => api.get<Leitor>(`/api/leitores/${id}`),
  cadastrar: (dados: LeitorCreate) => api.post<Leitor>("/api/leitores/", dados),
  atualizar: (id: number, dados: LeitorUpdate) =>
    api.put<Leitor>(`/api/leitores/${id}`, dados),
  historico: (id: number) =>
    api.get<LeitorHistorico>(`/api/leitores/${id}/historico`),
};

export const emprestimoApi = {
  listar: (params?: { id_leitor?: number; ativos?: boolean }) =>
    api.get<Emprestimo[]>("/api/emprestimos/", { params }),
  buscar: (id: number) => api.get<Emprestimo>(`/api/emprestimos/${id}`),
  registrar: (id_leitor: number, id_livro: number) =>
    api.post<Emprestimo>("/api/emprestimos/", { id_leitor, id_livro }),
  devolucao: (id: number) =>
    api.post<Emprestimo>(`/api/emprestimos/${id}/devolucao`),
  renovar: (id: number) =>
    api.post<Emprestimo>(`/api/emprestimos/${id}/renovacao`),
  prazo: (id: number) => api.get<PrazoInfo>(`/api/emprestimos/${id}/prazo`),
};

export default api;
