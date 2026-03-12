import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, History, Search } from "lucide-react";
import { leitorApi, type Leitor } from "../lib/api";

export default function LeitoresLista() {
  const [leitores, setLeitores] = useState<Leitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    carregarLeitores();
  }, []);

  async function carregarLeitores() {
    try {
      const res = await leitorApi.listar();
      setLeitores(res.data);
    } catch (err) {
      console.error("Erro ao carregar leitores:", err);
    } finally {
      setLoading(false);
    }
  }

  const leitoresFiltrados = leitores.filter(
    (l) =>
      l.nome.toLowerCase().includes(busca.toLowerCase()) ||
      l.email.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Leitores</h2>
        <Link
          to="/leitores/novo"
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          Novo Leitor
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border mb-6">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome ou email..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Carregando...</div>
        ) : leitoresFiltrados.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {busca ? "Nenhum leitor encontrado." : "Nenhum leitor cadastrado."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Nome
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Email
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Telefone
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Status
                  </th>
                  <th className="text-right p-4 text-sm font-medium text-gray-600">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {leitoresFiltrados.map((leitor) => (
                  <tr
                    key={leitor.id}
                    className="border-b last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 text-sm font-medium text-gray-900">
                      {leitor.nome}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {leitor.email}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {leitor.telefone || "—"}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          leitor.ativo
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {leitor.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/leitores/${leitor.id}/editar`}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/leitores/${leitor.id}/historico`}
                          className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Histórico"
                        >
                          <History className="h-4 w-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
