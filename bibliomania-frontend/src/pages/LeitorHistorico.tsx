import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar } from "lucide-react";
import { leitorApi, type LeitorHistorico as LeitorHistoricoType } from "../lib/api";

export default function LeitorHistorico() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [historico, setHistorico] = useState<LeitorHistoricoType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    carregarHistorico();
  }, [id]);

  async function carregarHistorico() {
    try {
      const res = await leitorApi.historico(Number(id));
      setHistorico(res.data);
    } catch {
      setError("Leitor não encontrado.");
    } finally {
      setLoading(false);
    }
  }

  function formatarData(dataStr: string) {
    return new Date(dataStr).toLocaleDateString("pt-BR");
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Carregando...</div>;
  }

  if (error || !historico) {
    return (
      <div className="text-center py-8 text-red-500">
        {error || "Erro ao carregar histórico."}
      </div>
    );
  }

  const { leitor, emprestimos } = historico;

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => navigate("/leitores")}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para lista
      </button>

      <div className="bg-white rounded-xl shadow-sm border mb-6">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">
            Perfil do Leitor
          </h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Nome</p>
              <p className="text-sm font-medium text-gray-900">{leitor.nome}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm font-medium text-gray-900">{leitor.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Telefone</p>
              <p className="text-sm font-medium text-gray-900">
                {leitor.telefone || "—"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Endereço</p>
              <p className="text-sm font-medium text-gray-900">
                {leitor.endereco || "—"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Cadastrado em</p>
              <p className="text-sm font-medium text-gray-900">
                {formatarData(leitor.data_cadastro)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`h-5 w-5 rounded-full ${
                leitor.ativo ? "bg-green-400" : "bg-red-400"
              }`}
            />
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <p className="text-sm font-medium text-gray-900">
                {leitor.ativo ? "Ativo" : "Inativo"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">
            Histórico de Empréstimos
          </h2>
        </div>
        {emprestimos.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Nenhum empréstimo registrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Livro
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Data Empréstimo
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Data Limite
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Devolução
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {emprestimos.map((emp) => (
                  <tr
                    key={emp.id}
                    className="border-b last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 text-sm font-medium text-gray-900">
                      {emp.livro_titulo}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {formatarData(emp.data_emprestimo)}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {formatarData(emp.data_limite)}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {emp.data_devolucao
                        ? formatarData(emp.data_devolucao)
                        : "—"}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          emp.status === "ativo"
                            ? "bg-yellow-100 text-yellow-800"
                            : emp.status === "devolvido"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {emp.status}
                      </span>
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
