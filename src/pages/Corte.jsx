import { useState } from "react";
import { FaRotateLeft, FaArrowRight, FaTrash } from "react-icons/fa6";
import "../styles/corte.css";
import { registrarHistorico } from "../services/osService";
import { getCurrentUser } from "../services/authService";
import { useOrdens } from "../hooks/useOrdens";

export default function Corte() {
  const [filtro, setFiltro] = useState("");
  const { ordens, atualizarOrdens } = useOrdens();

  const registrarAcaoNoHistorico = async (nomeSetor, acaoFeita, codigoDaOS) => {
    const usuarioLogado = getCurrentUser();
    const novoLog = {
      dataHora: new Date().toISOString(),
      funcionario: usuarioLogado?.nomeExibicao || usuarioLogado?.usuario || "Operador",
      setor: nomeSetor,
      acao: acaoFeita,
      codigoOS: codigoDaOS,
    };

    await registrarHistorico(novoLog);
  };

  const handleVoltar = async (indexOriginal) => {
    const novasOrdens = [...ordens];
    const osAlvo = novasOrdens[indexOriginal];
    osAlvo.status = "producao";
    await atualizarOrdens(novasOrdens);
    await registrarAcaoNoHistorico("Corte", "Retornou OS para Impressão", osAlvo.codigo);
  };

  const handleAvancar = async (indexOriginal) => {
    const novasOrdens = [...ordens];
    const osAlvo = novasOrdens[indexOriginal];
    osAlvo.status = "expedicao";
    await atualizarOrdens(novasOrdens);
    await registrarAcaoNoHistorico("Corte", "Avançou OS", osAlvo.codigo);
  };

  const handleExcluir = async (indexOriginal) => {
    if (!window.confirm("Excluir essa OS?")) return;
    const osExcluida = ordens[indexOriginal];
    const novasOrdens = ordens.filter((_, i) => i !== indexOriginal);
    await atualizarOrdens(novasOrdens);
    await registrarAcaoNoHistorico("Corte", "Excluiu OS", osExcluida.codigo);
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
      os.status === "corte" &&
      (os.empresa?.toLowerCase().includes(busca) ||
        os.telefone?.toLowerCase().includes(busca) ||
        os.codigo?.toLowerCase().includes(busca))
    );
  });

  return (
    <div className="os-conteudo-wrapper">
      <div className="os-header-flex">
        <h1 className="os-titulo-principal">Corte</h1>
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
                <div className="card-corte" key={os.codigo}>
                  <div className="icones">
                    <button 
                      className="iconeBtn" 
                      title="Retornar para Impressão"
                      onClick={() => handleVoltar(indexOriginal)}
                    >
                      <FaRotateLeft />
                    </button>
                    <button 
                      className="iconeBtn" 
                      title="Enviar para Expedição"
                      onClick={() => handleAvancar(indexOriginal)}
                    >
                      <FaArrowRight />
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
            <p className="os-vazia-texto">Nenhuma OS aguardando corte.</p>
          )}
        </div>
      </div>
    </div>
  );
}
