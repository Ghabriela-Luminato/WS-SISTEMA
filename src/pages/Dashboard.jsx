import "../styles/dashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../services/authService";
import { buscarOrdens } from "../services/osService";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

import { Doughnut, Bar, Pie } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

export default function Dashboard() {
  const [dados, setDados] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // 1. VERIFICAÇÃO DE SESSÃO: Se não estiver logado, vai para a tela de Login
    const usuario = getCurrentUser();
    if (!usuario) {
      navigate("/");
      return;
    }

    try {
      
      // 2. VERIFICAÇÃO DE PERMISSÃO: Se NÃO for Administrador, barra o Dashboard na hora
      if (usuario.setor !== "Administrador" && (!usuario.setores || !usuario.setores.includes("Administrador"))) {
        
        let setorNome = usuario.setor || "";
        if (usuario.setores && usuario.setores.length > 0) {
          setorNome = usuario.setores[0];
        }

        const setorFormatado = setorNome.toLowerCase().trim();

        // Redireciona cada setor produtivo para seu caminho correspondente
        if (setorFormatado.includes("pré") || setorFormatado.includes("pre")) {
          navigate("/pre-impressao");
        } else if (setorFormatado.includes("impress")) {
          navigate("/impressao");
        } else if (setorFormatado.includes("corte")) {
          navigate("/corte");
        } else if (setorFormatado.includes("exped")) {
          navigate("/expedicao");
        } else {
          // RESOLUÇÃO DO PROBLEMA DA ANA: Redireciona para "/os" (rota exata do seu AppRoutes)
          navigate("/os"); 
        }
        return; 
      }
    } catch {
      // Caso dê erro de leitura, joga para "/os" por segurança
      navigate("/os");
      return;
    }

    // Se passou na trava (é Administrador), carrega o painel normalmente
    const carregarOrdens = async () => {
      const ordens = await buscarOrdens();
      setDados(ordens);
    };

    carregarOrdens();
  }, [navigate]);

  // Contadores estruturados para alimentar os gráficos
  const statusContagem = {
    pre: 0,
    producao: 0,
    corte: 0,
    expedicao: 0,
    finalizado: 0,
  };

  const tipoContagem = {};

  dados.forEach((os) => {
    const status = (os.status || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (statusContagem[status] !== undefined) {
      statusContagem[status]++;
    }

    const tipo = os.tipo || "Não informado";
    tipoContagem[tipo] = (tipoContagem[tipo] || 0) + 1;
  });

  const totalOS = dados.length;
  const emProducao = statusContagem.pre + statusContagem.producao + statusContagem.corte + statusContagem.expedicao;
  const finalizadas = statusContagem.finalizado;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 12, font: { size: 12 } }
      }
    }
  };

  return (
    <div className="dashboard-container">
      <div className="kpis">
        <div className="kpi">
          <h2>{totalOS}</h2>
          <span>Total de Ordens</span>
        </div>

        <div className="kpi">
          <h2>{emProducao}</h2>
          <span>Em Produção</span>
        </div>

        <div className="kpi">
          <h2>{finalizadas}</h2>
          <span>Finalizadas</span>
        </div>
      </div>

      <div className="dashboard-grid-graficos">
        <div className="grafico">
          <h3>Status da Produção</h3>
          <div className="chart-wrapper">
            <Doughnut
              options={chartOptions}
              data={{
                labels: ["Pré-impressão", "Impressão", "Corte", "Expedição", "Finalizado"],
                datasets: [
                  {
                    data: [
                      statusContagem.pre,
                      statusContagem.producao,
                      statusContagem.corte,
                      statusContagem.expedicao,
                      statusContagem.finalizado,
                    ],
                    backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#a855f7", "#ef4444"],
                  },
                ],
              }}
            />
          </div>
        </div>

        <div className="grafico format-wide">
          <h3>Tipos de Serviço mais pedidos</h3>
          <div className="chart-wrapper">
            <Bar
              options={chartOptions}
              data={{
                labels: Object.keys(tipoContagem),
                datasets: [
                  {
                    label: "Quantidade",
                    data: Object.values(tipoContagem),
                    backgroundColor: "#3b82f6",
                  },
                ],
              }}
            />
          </div>
        </div>

        <div className="grafico">
          <h3>Demanda por Setor</h3>
          <div className="chart-wrapper">
            <Pie
              options={chartOptions}
              data={{
                labels: ["Pré-impressão", "Impressão", "Corte", "Expedição"],
                datasets: [
                  {
                    data: [
                      statusContagem.pre,
                      statusContagem.producao,
                      statusContagem.corte,
                      statusContagem.expedicao,
                    ],
                    backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#a855f7"],
                  },
                ],
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}