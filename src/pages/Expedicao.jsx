import { useState, useEffect } from "react";
import { FaCheck, FaXmark, FaRotateLeft, FaTrash } from "react-icons/fa6";
import "../styles/expedicao.css";
import { buscarOrdens, salvarOrdens, registrarHistorico } from "../services/osService";
import { getCurrentUser } from "../services/authService";

export default function Expedicao() {
  const [filtro, setFiltro] = useState("");
  const [ordens, setOrdens] = useState([]);

  useEffect(() => {
    const carregar = async () => {
      const dados = await buscarOrdens();
      setOrdens(dados);
    };

    carregar();
  }, []);

  useEffect(() => {
    if (ordens.length >= 0) {
      salvarOrdens(ordens).catch(() => {});
    }
  }, [ordens]);

  const registrarAcaoNoHistorico = async (acaoFeita, codigoDaOS) => {
    const usuarioLogado = getCurrentUser();
    const novoLog = {
      dataHora: new Date().toISOString(),
      funcionario: usuarioLogado?.nomeExibicao || usuarioLogado?.usuario || "Operador de Expedição",
      setor: usuarioLogado?.setor || usuarioLogado?.setores?.[0] || "Expedição",
      acao: acaoFeita,
      codigoOS: codigoDaOS,
    };

    await registrarHistorico(novoLog);
  };

  const salvarDados = (novasOrdens) => {
    setOrdens(novasOrdens);
  };

  const handleEntregue = async (indexOriginal) => {
    const novasOrdens = [...ordens];
    const osAlvo = novasOrdens[indexOriginal];
    osAlvo.status = "finalizado";
    salvarDados(novasOrdens);
    await registrarAcaoNoHistorico("Entregue", osAlvo.codigo);
  };

  const handleNaoEntregue = async (indexOriginal) => {
    const novasOrdens = [...ordens];
    const osAlvo = novasOrdens[indexOriginal];
    osAlvo.status = "corte";
    salvarDados(novasOrdens);
    await registrarAcaoNoHistorico("Não Entregue", osAlvo.codigo);
  };

  const handleRetornar = async (indexOriginal) => {
    const novasOrdens = [...ordens];
    const osAlvo = novasOrdens[indexOriginal];
    osAlvo.status = "corte";
    salvarDados(novasOrdens);
    await registrarAcaoNoHistorico("Retornou OS para Corte", osAlvo.codigo);
  };

  const handleExcluir = async (indexOriginal) => {
    if (!window.confirm("Excluir esta OS?")) return;
    const osExcluida = ordens[indexOriginal];
    const novasOrdens = ordens.filter((_, i) => i !== indexOriginal);
    salvarDados(novasOrdens);
    await registrarAcaoNoHistorico("Excluiu OS", osExcluida.codigo);
  };

  const formatarData = (dataISO) => {
    if (!dataISO) return "-";
    const partes = dataISO.split("-");
    if (partes.length !== 3) return dataISO;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  const busca = filtro.toLowerCase();
  const listaFiltrada = ordens.filter((os) => {
    return (
      os.status === "expedicao" &&
      (os.empresa?.toLowerCase().includes(busca) ||
        os.telefone?.toLowerCase().includes(busca) ||
        os.codigo?.toLowerCase().includes(busca))
    );
  });

  return (
    <div className="os-conteudo-wrapper">
      <div className="os-header-flex">
        <h1 className="os-titulo-principal">Expedição</h1>
      </div>

      <div className="os-corpo-pagina">
        <input
          id="filtro"
          placeholder="Pesquisar por empresa, telefone ou código..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />

        <div className="lista">
          {listaFiltrada.length > 0 ? (
            listaFiltrada.map((os) => {
              const indexOriginal = ordens.findIndex((o) => o.codigo === os.codigo);

              return (
                <div className="card-expedicao" key={os.codigo}>
                  <div className="icones">
                    <button 
                      className="iconeBtn" 
                      title="Marcar como Entregue"
                      onClick={() => handleEntregue(indexOriginal)}
                    >
                      <FaCheck />
                    </button>
                    <button 
                      className="iconeBtn" 
                      title="Marcar como Não Entregue"
                      onClick={() => handleNaoEntregue(indexOriginal)}
                    >
                      <FaXmark />
                    </button>
                    <button 
                      className="iconeBtn" 
                      title="Retornar para o Corte"
                      onClick={() => handleRetornar(indexOriginal)}
                    >
                      <FaRotateLeft />
                    </button>
                    <button 
                      className="iconeBtn" 
                      title="Excluir OS"
                      onClick={() => handleExcluir(indexOriginal)}
                    >
                      <FaTrash />
                    </button>
                  </div>

                  <div className="titulo">{os.empresa} ({os.codigo})</div>
                  <div className="campo"><b>Data:</b> {formatarData(os.data)}</div>
                  <div className="campo"><b>Tipo:</b> {os.tipo || "-"}</div>
                  <div className="campo"><b>Quantidade:</b> {os.quantidade || "-"}</div>
                  <div className="campo"><b>Telefone:</b> {os.telefone || "-"}</div>
                  <div className="campo"><b>Observação:</b> {os.observacao || "-"}</div>
                </div>
              );
            })
          ) : (
            <p className="os-vazia-texto">Nenhuma OS na Expedição.</p>
          )}
        </div>
      </div>
    </div>
  );
}