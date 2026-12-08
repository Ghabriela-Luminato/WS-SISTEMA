import { useState, useEffect } from "react";
import { FaCheck, FaXmark, FaClock, FaTrash } from "react-icons/fa6";
import "../styles/avaliacaoProcesso.css";
import { buscarHistorico, limparHistorico } from "../services/osService";

export default function AvaliacaoProcesso() {
  const [periodo, setPeriodo] = useState("mes");
  const [filtroFuncionario, setFiltroFuncionario] = useState("");
  const [historico, setHistorico] = useState([]);

  const carregarHistorico = async () => {
    const dados = await buscarHistorico();
    setHistorico(dados);
  };

  useEffect(() => {
    carregarHistorico();
  }, []);

  // 2. Limpa com Alerta (isso zera a tela, por isso ela aparece como "inicial")
  const handleLimparHistorico = async () => {
    if (!window.confirm("Deseja realmente apagar todo o histórico de auditoria?")) return;
    await limparHistorico();
    setHistorico([]);
    alert("Histórico apagado com sucesso!");
  };

  const filtrarPorData = (logData) => {
    const dataLog = new Date(logData);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    dataLog.setHours(0, 0, 0, 0);
    const diferencaDias = Math.floor((hoje - dataLog) / (1000 * 60 * 60 * 24));

    if (periodo === "dia") return diferencaDias === 0;
    if (periodo === "semana") return diferencaDias <= 7;
    if (periodo === "mes") return diferencaDias <= 30;
    return true;
  };

  const dadosFiltrados = historico.filter((log) => {
    const atendeData = filtrarPorData(log.dataHora);
    const busca = filtroFuncionario.toLowerCase();
    return (
      atendeData &&
      (log.funcionario?.toLowerCase().includes(busca) ||
       log.setor?.toLowerCase().includes(busca) ||
       log.codigoOS?.toLowerCase().includes(busca))
    );
  });

  // KPIs
  const totalProcessadas = dadosFiltrados.length;
  const totalEntregues = dadosFiltrados.filter(log => log.acao === "Entregue").length;
  const totalNaoEntregues = dadosFiltrados.filter(log => log.acao === "Não Entregue").length;

  const formatarDataHora = (dataISO) => {
    if (!dataISO) return "-";
    const data = new Date(dataISO);
    return data.toLocaleString("pt-BR", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <div className="os-conteudo-wrapper">
      <div className="os-header-flex">
        <h1 className="os-titulo-principal">Avaliação do Processo</h1>
      </div>

      <div className="os-corpo-pagina">
        {/* KPIs */}
        <div className="avaliacao-kpis">
          <div className="card-kpi-aval">
            <div className="kpi-aval-icone azul"><FaClock /></div>
            <div className="kpi-aval-info">
              <h3>{totalProcessadas}</h3>
              <span>Ações Registradas</span>
            </div>
          </div>
          <div className="card-kpi-aval">
            <div className="kpi-aval-icone verde"><FaCheck /></div>
            <div className="kpi-aval-info">
              <h3>{totalEntregues}</h3>
              <span>OS Entregues</span>
            </div>
          </div>
          <div className="card-kpi-aval">
            <div className="kpi-aval-icone vermelho"><FaXmark /></div>
            <div className="kpi-aval-info">
              <h3>{totalNaoEntregues}</h3>
              <span>Não Entregues</span>
            </div>
          </div>
        </div>

        {/* Barra de Filtros e Pesquisa Compacta */}
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: "20px",
          gap: "10px"
        }}>
          <div className="filtros-periodo-buttons" style={{ display: "flex", gap: "8px", margin: 0 }}>
            <button className={`btn-periodo ${periodo === "dia" ? "ativo" : ""}`} onClick={() => setPeriodo("dia")}>Hoje</button>
            <button className={`btn-periodo ${periodo === "semana" ? "ativo" : ""}`} onClick={() => setPeriodo("semana")}>Esta Semana</button>
            <button className={`btn-periodo ${periodo === "mes" ? "ativo" : ""}`} onClick={() => setPeriodo("mes")}>Este Mês</button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input
              placeholder="Pesquisar..."
              value={filtroFuncionario}
              onChange={(e) => setFiltroFuncionario(e.target.value)}
              style={{ width: "200px", margin: 0, height: "38px" }}
            />
            <button 
              onClick={handleLimparHistorico}
              style={{
                background: "none", border: "none", color: "#adb5bd",
                cursor: "pointer", display: "flex", alignItems: "center",
                gap: "5px", fontSize: "0.75rem", whiteSpace: "nowrap"
              }}
              onMouseEnter={(e) => e.target.style.color = "#dc3545"}
              onMouseLeave={(e) => e.target.style.color = "#adb5bd"}
            >
              <FaTrash size={12} /> Limpar histórico
            </button>
          </div>
        </div>

        {/* Tabela */}
        <div className="tabela-wrapper">
          <table className="tabela-avaliacao">
            <thead>
              <tr>
                <th>Data / Hora</th>
                <th>Funcionário</th>
                <th>Setor</th>
                <th>Ação Realizada</th>
                <th>Código OS</th>
              </tr>
            </thead>
            <tbody>
              {dadosFiltrados.length > 0 ? (
                dadosFiltrados.map((log, index) => (
                  <tr key={index}>
                    <td>{formatarDataHora(log.dataHora)}</td>
                    <td className="font-bold">{log.funcionario}</td>
                    
                    {/* Lógica do Setor: Se o nome for o seu ou se o log gravou Fila Inicial por erro, ele mostra Admin */}
                    <td>
                      {log.setor === "Fila Inicial" || log.setor === "Pré-impressão" ? (
                        <span style={{color: "#0d6efd", fontWeight: "bold"}}>Admin</span>
                      ) : (
                        log.setor || "Geral"
                      )}
                    </td>

                    <td>
                      <span className={`status-acao ${log.acao === "Entregue" ? "sucesso" : log.acao === "Não Entregue" ? "perigo" : "neutro"}`}>
                        {log.acao}
                      </span>
                    </td>
                    <td>#{log.codigoOS}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="tabela-vazia">Aguardando novas atividades...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}