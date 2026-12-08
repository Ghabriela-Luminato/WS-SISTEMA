import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import "../styles/sidebar.css";
import { getCurrentUser, getNomeExibicaoUsuario } from "../services/authService";
import { buscarOrdens } from "../services/osService";

import {
  FaHouse,
  FaChevronDown,
  FaFileLines,
  FaMagnifyingGlass,
  FaPrint,
  FaScissors,
  FaTruck,
  FaUserGear
} from "react-icons/fa6";

export default function Sidebar({ menuAberto }) {
  const [submenuAberto, setSubmenuAberto] = useState(false);
  const [setoresUsuario, setSetoresUsuario] = useState([]);
  const [usuarioNome, setUsuarioNome] = useState("");

  const [contadores, setContadores] = useState({
    osInicial: 0,
    pre: 0,
    impressao: 0,
    corte: 0,
    expedicao: 0,
  });

  useEffect(() => {
    // Carrega os setores dinâmicos do usuário logado
    const dadosSessao = getCurrentUser();
    if (dadosSessao) {
      const nomeExibido = getNomeExibicaoUsuario(dadosSessao);
      setUsuarioNome(nomeExibido);
      if (dadosSessao.setores) {
        setSetoresUsuario(dadosSessao.setores);
      } else if (dadosSessao.setor) {
        setSetoresUsuario([dadosSessao.setor]);
      }
    }

    function contarOrdens(dados) {
      let osInicial = 0; 
      let pre = 0; 
      let impressao = 0; 
      let corte = 0; 
      let expedicao = 0;

      dados.forEach((os) => {
        const status = (os.status || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (status === "os" || status === "") osInicial++; 
        if (status === "pre") pre++;
        if (status === "producao") impressao++;
        if (status === "corte") corte++;
        if (status === "expedicao") expedicao++;
      });

      setContadores({ osInicial, pre, impressao, corte, expedicao });
    }

    async function atualizarContadores() {
      const dados = await buscarOrdens();
      contarOrdens(dados);
    }

    const atualizarContadoresImediatamente = (evento) => {
      const dados = evento.detail?.ordens;
      if (Array.isArray(dados)) contarOrdens(dados);
    };

    atualizarContadores();
    const intervalo = setInterval(atualizarContadores, 3000);
    window.addEventListener("ordens-atualizando", atualizarContadoresImediatamente);

    return () => {
      clearInterval(intervalo);
      window.removeEventListener("ordens-atualizando", atualizarContadoresImediatamente);
    };
  }, []);

  // Verifica se a conta possui a role de Administrador
  const isAdmin = setoresUsuario.includes("Administrador") || ["ghabriela"].includes((usuarioNome || "").toLowerCase()) || usuarioNome === "GHABRIELA";

  // Função auxiliar para validar se o usuário pertence a um determinado setor
  const temAcesso = (setorNome) => isAdmin || setoresUsuario.includes(setorNome);

  return (
    <nav className={`sidebar ${menuAberto ? "active" : ""}`}>
      <ul className="menu">
        
        {/* Menu Home e Submenus: Exclusivos do Administrador */}
        {isAdmin && (
          <>
            <li>
              <a href="#" onClick={(e) => { e.preventDefault(); setSubmenuAberto(!submenuAberto); }}>
                <FaHouse /> Home
                <FaChevronDown style={{ marginLeft: "auto", transform: submenuAberto ? "rotate(180deg)" : "rotate(0deg)", transition: ".3s" }} />
              </a>
            </li>
            {submenuAberto && (
              <ul className="submenu">
                <li><NavLink to="/dashboard">Dashboard</NavLink></li>
                <li><NavLink to="/avaliacao">Gestão de Produção</NavLink></li>
              </ul>
            )}
          </>
        )}

        {/* Links controlados dinamicamente por múltiplos setores */}
        {temAcesso("Ordem de Serviço") && (
          <li>
            <NavLink to="/os">
              <FaFileLines /> Ordem de Serviço
              <span className="contador">{contadores.osInicial}</span>
            </NavLink>
          </li>
        )}

        {temAcesso("Pré-impressão") && (
          <li>
            <NavLink to="/pre-impressao">
              <FaMagnifyingGlass /> Pré-impressão
              <span className="contador vermelho">{contadores.pre}</span>
            </NavLink>
          </li>
        )}

        {temAcesso("Impressão") && (
          <li>
            <NavLink to="/impressao">
              <FaPrint /> Impressão
              <span className="contador laranja">{contadores.impressao}</span>
            </NavLink>
          </li>
        )}

        {temAcesso("Corte") && (
          <li>
            <NavLink to="/corte">
              <FaScissors /> Corte
              <span className="contador verde">{contadores.corte}</span>
            </NavLink>
          </li>
        )}

        {temAcesso("Expedição") && (
          <li>
            <NavLink to="/expedicao">
              <FaTruck /> Expedição
              <span className="contador">{contadores.expedicao}</span>
            </NavLink>
          </li>
        )}

        {/* Gerenciar Perfil: Visível para todos os logados */}
        <li>
          <NavLink to="/perfil">
            <FaUserGear /> Gerenciar Perfil
          </NavLink>
        </li>
      </ul>

      <div className="sidebar-footer">
        <strong>Desenvolvido por DeltaTech</strong>
        <span>WS System v1.0</span>
      </div>
    </nav>
  );
}
