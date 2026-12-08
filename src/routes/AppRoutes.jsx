import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "../pages/Dashboard"; // Ajuste o caminho se necessário
import OrdemServico from "../pages/OrdemServico";
import PreImpressao from "../pages/PreImpressao";
import Impressao from "../pages/Impressao";
import Corte from "../pages/Corte";
import Expedicao from "../pages/Expedicao";
import Avaliacao from "../pages/Avaliacao";
import Perfil from "../pages/Perfil";
import Login from "../pages/Login"; // Se tiver uma página de Login

export default function AppRoutes() {
  return (
    <Routes>
      {/* Rota inicial / Login */}
      <Route path="/" element={<Login />} />

      {/* Painel do Administrador */}
      <Route path="/dashboard" element={<Dashboard />} />

      {/* Rotas Operacionais */}
      <Route path="/ordem-servico" element={<OrdemServico />} />
      <Route path="/os" element={<OrdemServico />} />
      <Route path="/pre-impressao" element={<PreImpressao />} />
      <Route path="/impressao" element={<Impressao />} />
      <Route path="/corte" element={<Corte />} />
      <Route path="/expedicao" element={<Expedicao />} />
      <Route path="/avaliacao" element={<Avaliacao />} />
      <Route path="/perfil" element={<Perfil />} />

      {/* Rota de Fallback: Se digitar algo errado, redireciona de volta */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}