import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import LeitoresLista from "./pages/LeitoresLista";
import LeitorForm from "./pages/LeitorForm";
import LeitorHistorico from "./pages/LeitorHistorico";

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
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
