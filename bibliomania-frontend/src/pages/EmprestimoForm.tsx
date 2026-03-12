import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { emprestimoApi, leitorApi, type Leitor, type Livro } from "../lib/api";
import api from "../lib/api";

export default function EmprestimoForm() {
  const navigate = useNavigate();
  const [leitores, setLeitores] = useState<Leitor[]>([]);
  const [livros, setLivros] = useState<Livro[]>([]);
  const [idLeitor, setIdLeitor] = useState<number | "">("");
  const [idLivro, setIdLivro] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leitoresRes, livrosRes] = await Promise.all([
          leitorApi.listar(),
          api.get<Livro[]>("/api/livros/"),
        ]);
        setLeitores(leitoresRes.data.filter((l) => l.ativo));
        setLivros(livrosRes.data);
      } catch {
        setErro("Erro ao carregar dados");
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (idLeitor === "" || idLivro === "") {
      setErro("Selecione o leitor e o livro");
      return;
    }
    setLoading(true);
    setErro("");
    try {
      await emprestimoApi.registrar(idLeitor as number, idLivro as number);
      navigate("/emprestimos");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response: { data: { detail: string } } }).response.data
              .detail
          : "Erro ao registrar empréstimo";
      setErro(msg);
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="text-center py-10 text-gray-500">Carregando...</div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <button
        onClick={() => navigate("/emprestimos")}
        className="flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </button>

      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Novo Empréstimo
        </h2>

        {erro && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Leitor *
            </label>
            <select
              value={idLeitor}
              onChange={(e) =>
                setIdLeitor(e.target.value ? Number(e.target.value) : "")
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            >
              <option value="">Selecione um leitor</option>
              {leitores.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nome} ({l.email})
                </option>
              ))}
            </select>
            {leitores.length === 0 && (
              <p className="text-xs text-gray-400 mt-1">
                Nenhum leitor ativo cadastrado
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Livro *
            </label>
            <select
              value={idLivro}
              onChange={(e) =>
                setIdLivro(e.target.value ? Number(e.target.value) : "")
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            >
              <option value="">Selecione um livro</option>
              {livros.map((l) => (
                <option key={l.id} value={l.id} disabled={l.estoque <= 0}>
                  {l.titulo} - {l.autor}{" "}
                  {l.estoque <= 0 ? "(sem estoque)" : `(${l.estoque} disp.)`}
                </option>
              ))}
            </select>
            {livros.length === 0 && (
              <p className="text-xs text-gray-400 mt-1">
                Nenhum livro cadastrado
              </p>
            )}
          </div>

          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
            <p>
              Prazo de devolução: <strong>14 dias</strong>
            </p>
            <p>
              Renovações permitidas: <strong>até 2 vezes</strong>
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Registrando..." : "Registrar Empréstimo"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/emprestimos")}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
