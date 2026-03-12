import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, RotateCcw, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { emprestimoApi, type Emprestimo } from "../lib/api";

export default function EmprestimosLista() {
  const [emprestimos, setEmprestimos] = useState<Emprestimo[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroAtivos, setFiltroAtivos] = useState(false);
  const [erro, setErro] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const carregar = async () => {
    setLoading(true);
    try {
      const res = await emprestimoApi.listar(
        filtroAtivos ? { ativos: true } : undefined
      );
      setEmprestimos(res.data);
    } catch {
      setErro("Erro ao carregar empréstimos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [filtroAtivos]);

  const handleDevolucao = async (id: number) => {
    if (!confirm("Confirmar devolução?")) return;
    setActionLoading(id);
    try {
      await emprestimoApi.devolucao(id);
      await carregar();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response: { data: { detail: string } } }).response.data
              .detail
          : "Erro ao registrar devolução";
      alert(msg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRenovacao = async (id: number) => {
    setActionLoading(id);
    try {
      await emprestimoApi.renovar(id);
      await carregar();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response: { data: { detail: string } } }).response.data
              .detail
          : "Erro ao renovar empréstimo";
      alert(msg);
    } finally {
      setActionLoading(null);
    }
  };

  const statusBadge = (status: string, dataLimite: string) => {
    const atrasado =
      status === "ativo" && new Date(dataLimite) < new Date();
    if (status === "devolvido") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
          <CheckCircle className="h-3 w-3" />
          Devolvido
        </span>
      );
    }
    if (atrasado) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
          <AlertTriangle className="h-3 w-3" />
          Atrasado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
        <Clock className="h-3 w-3" />
        Ativo
      </span>
    );
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("pt-BR");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Empréstimos</h2>
        <Link
          to="/emprestimos/novo"
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Novo Empréstimo
        </Link>
      </div>

      <div className="mb-4">
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={filtroAtivos}
            onChange={(e) => setFiltroAtivos(e.target.checked)}
            className="rounded border-gray-300"
          />
          Mostrar apenas ativos
        </label>
      </div>

      {erro && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">
          {erro}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-500">Carregando...</div>
      ) : emprestimos.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 mb-4">Nenhum empréstimo encontrado.</p>
          <Link
            to="/emprestimos/novo"
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            Registrar primeiro empréstimo
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  #
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Leitor
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Livro
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Data Empréstimo
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Data Limite
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {emprestimos.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-500">{e.id}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {e.leitor_nome}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {e.livro_titulo}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {formatDate(e.data_emprestimo)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {formatDate(e.data_limite)}
                  </td>
                  <td className="px-4 py-3">
                    {statusBadge(e.status, e.data_limite)}
                  </td>
                  <td className="px-4 py-3">
                    {e.status !== "devolvido" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDevolucao(e.id)}
                          disabled={actionLoading === e.id}
                          className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-md hover:bg-green-100 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="h-3 w-3 inline mr-1" />
                          Devolver
                        </button>
                        <button
                          onClick={() => handleRenovacao(e.id)}
                          disabled={actionLoading === e.id}
                          className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-md hover:bg-blue-100 transition-colors disabled:opacity-50"
                        >
                          <RotateCcw className="h-3 w-3 inline mr-1" />
                          Renovar ({e.renovacoes}/2)
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
