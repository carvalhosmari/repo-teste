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

export const leitorApi = {
  listar: () => api.get<Leitor[]>("/api/leitores/"),
  buscar: (id: number) => api.get<Leitor>(`/api/leitores/${id}`),
  cadastrar: (dados: LeitorCreate) => api.post<Leitor>("/api/leitores/", dados),
  atualizar: (id: number, dados: LeitorUpdate) =>
    api.put<Leitor>(`/api/leitores/${id}`, dados),
  historico: (id: number) =>
    api.get<LeitorHistorico>(`/api/leitores/${id}/historico`),
};

export default api;
