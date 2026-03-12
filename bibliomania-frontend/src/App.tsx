import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import LeitoresLista from "./pages/LeitoresLista";
import LeitorForm from "./pages/LeitorForm";
import LeitorHistorico from "./pages/LeitorHistorico";
import EmprestimosLista from "./pages/EmprestimosLista";
import EmprestimoForm from "./pages/EmprestimoForm";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/leitores" element={<LeitoresLista />} />
          <Route path="/leitores/novo" element={<LeitorForm />} />
          <Route path="/leitores/:id/editar" element={<LeitorForm />} />
          <Route path="/leitores/:id/historico" element={<LeitorHistorico />} />
          <Route path="/emprestimos" element={<EmprestimosLista />} />
          <Route path="/emprestimos/novo" element={<EmprestimoForm />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
