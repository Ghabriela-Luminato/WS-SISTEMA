import { useState, useEffect } from "react";
import { FaPlus, FaPen, FaTrash, FaArrowRight, FaTimes } from "react-icons/fa";
import "../styles/ordemServico.css";
import { buscarOrdens, salvarOrdens, registrarHistorico } from "../services/osService";
import { getCurrentUser } from "../services/authService";

export default function OrdemServico() {
  const [mostrarModal, setMostrarModal] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [editIndex, setEditIndex] = useState(null);

  const [form, setForm] = useState({
    empresa: "",
    data: "",
    telefone: "",
    tipo: "",
    quantidade: "",
    observacao: ""
  });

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

  // CORREÇÃO CRÍTICA: FUNÇÃO DE REGISTRO QUE PEGA RIGOROSAMENTE O SETOR DO FUNCIONÁRIO
  const registrarAcaoNoHistorico = async (acaoFeita, codigoDaOS) => {
    const usuarioLogado = getCurrentUser();
    const novoLog = {
      dataHora: new Date().toISOString(),
      funcionario: usuarioLogado?.nomeExibicao || usuarioLogado?.usuario || "Operador",
      setor: usuarioLogado?.setor || usuarioLogado?.setores?.[0] || "Geral",
      acao: acaoFeita,
      codigoOS: codigoDaOS,
    };

    await registrarHistorico(novoLog);
  };

  const limparFormulario = () => {
    setForm({ empresa: "", data: "", telefone: "", tipo: "", quantidade: "", observacao: "" });
    setEditIndex(null);
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((prev) => ({ ...prev, [id]: value }));
  };

  const gerarCodigo = () => "OS-" + Math.floor(1000 + Math.random() * 9000);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editIndex !== null) {
      const novasOrdens = [...ordens];
      novasOrdens[editIndex] = { ...novasOrdens[editIndex], ...form };
      setOrdens(novasOrdens);
      await registrarAcaoNoHistorico("Editou OS", novasOrdens[editIndex].codigo);
    } else {
      const codigoGerado = gerarCodigo();
      const novaOS = { ...form, codigo: codigoGerado, status: "os" };
      setOrdens((prev) => [...prev, novaOS]);
      await registrarAcaoNoHistorico("Criou Nova OS", codigoGerado);
    }
    setMostrarModal(false);
    limparFormulario();
  };

  const handleEditar = (index) => {
    const os = ordens[index];
    setForm({
      empresa: os.empresa,
      data: os.data,
      telefone: os.telefone || "",
      tipo: os.tipo,
      quantidade: os.quantidade || "",
      observacao: os.observacao || ""
    });
    setEditIndex(index);
    setMostrarModal(true);
  };

  const handleExcluir = async (index) => {
    if (!window.confirm("Excluir esta OS?")) return;
    const osExcluida = ordens[index];
    setOrdens(ordens.filter((_, i) => i !== index));
    await registrarAcaoNoHistorico("Excluiu OS", osExcluida.codigo);
  };

  const handleAvançarOS = async (index) => {
    const novasOrdens = [...ordens];
    const os = novasOrdens[index];
    if (os.status === "os") {
      os.status = "pre";
      setOrdens(novasOrdens);
      await registrarAcaoNoHistorico("Avançou OS", os.codigo);
    }
  };

  const formatarData = (dataISO) => {
    if (!dataISO) return "-";
    const partes = dataISO.split("-");
    if (partes.length !== 3) return dataISO;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  const busca = filtro.toLowerCase();
  const listaFiltra = ordens.filter((os) => {
    if (os.status !== "os") return false;
    return (
      os.empresa?.toLowerCase().includes(busca) ||
      os.telefone?.toLowerCase().includes(busca) ||
      os.tipo?.toLowerCase().includes(busca) ||
      os.codigo?.toLowerCase().includes(busca)
    );
  });

  return (
    <div className="os-conteudo-wrapper">
      <div className="os-header-flex">
        <h1 className="os-titulo-principal">Controle de Ordens de Serviço</h1>
        <button id="btnNova" onClick={() => { setMostrarModal(true); limparFormulario(); }}>
          <FaPlus /> Nova OS
        </button>
      </div>

      <div className="os-corpo-pagina">
        {mostrarModal && (
          <div className="os-modal-overlay">
            <div className="os-modal-container">
              <div className="os-modal-header">
                <span className="os-modal-titulo">
                  {editIndex !== null ? "Editar Ordem de Serviço" : "Nova Ordem de Serviço"}
                </span>
                <button type="button" className="os-modal-fechar" onClick={() => { setMostrarModal(false); limparFormulario(); }}>
                  <FaTimes />
                </button>
              </div>

              <form id="formOS" onSubmit={handleSubmit}>
                <div className="os-modal-grid">
                  <div className="os-campo-grupo format-2col">
                    <label htmlFor="empresa">Nome da empresa</label>
                    <input id="empresa" placeholder="Digite o nome da empresa" value={form.empresa} onChange={handleChange} required />
                  </div>

                  <div className="os-campo-grupo">
                    <label htmlFor="data">Data de Entrada</label>
                    <input id="data" type="date" value={form.data} onChange={handleChange} required />
                  </div>

                  <div className="os-campo-grupo">
                    <label htmlFor="telefone">Telefone</label>
                    <input id="telefone" placeholder="(00) 00000-0000" value={form.telefone} onChange={handleChange} />
                  </div>

                  <div className="os-campo-grupo format-2col">
                    <label htmlFor="tipo">Tipo de serviço</label>
                    <input id="tipo" placeholder="Ex: Banner, Adesivo, Cartão..." value={form.tipo} onChange={handleChange} required />
                  </div>

                  <div className="os-campo-grupo">
                    <label htmlFor="quantidade">Quantidade</label>
                    <input id="quantidade" type="number" placeholder="0" value={form.quantidade} onChange={handleChange} />
                  </div>

                  <div className="os-campo-grupo format-full">
                    <label htmlFor="observacao">Observações</label>
                    <textarea id="observacao" placeholder="Caso haja alguma especificação, digite aqui..." value={form.observacao} onChange={handleChange} />
                  </div>
                </div>

                <div className="os-modal-acoes">
                  <button className="btn-cancelar" type="button" onClick={() => { setMostrarModal(false); limparFormulario(); }}>
                    Cancelar
                  </button>
                  <button className="btn-salvar" type="submit">
                    {editIndex !== null ? "Atualizar OS" : "Salvar OS"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <input
          id="filtro"
          placeholder="Pesquisar por empresa, telefone ou código..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />

        <div className="lista">
          {listaFiltra.map((os) => {
            const indexOriginal = ordens.findIndex((o) => o.codigo === os.codigo);
            return (
              <div className="card" key={os.codigo}>
                <div className="icones">
                  <button className="iconeBtn azul-os" title="Avançar" onClick={() => handleAvançarOS(indexOriginal)}>
                    <FaArrowRight />
                  </button>
                  <button className="iconeBtn azul-os" title="Editar" onClick={() => handleEditar(indexOriginal)}>
                    <FaPen />
                  </button>
                  <button className="iconeBtn azul-os" title="Excluir" onClick={() => handleExcluir(indexOriginal)}>
                    <FaTrash />
                  </button>
                </div>

                <div className="titulo">{os.empresa} ({os.codigo})</div>
                <div className="campo"><b>Data:</b> {formatarData(os.data)}</div>
                <div className="campo"><b>Telefone:</b> {os.telefone || "-"}</div>
                <div className="campo"><b>Tipo:</b> {os.tipo || "-"}</div>
                <div className="campo"><b>Quantidade:</b> {os.quantidade || "-"}</div>
                <div className="campo"><b>Observações:</b> {os.observacao || "-"}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}