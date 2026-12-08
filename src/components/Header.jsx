import "../styles/header.css";
import { useEffect, useState } from "react";
import {
  FaBars,
  FaSignOutAlt,
  FaUserCircle,
} from "react-icons/fa";
import logo from "../assets/LOGO.png";
import { logout as logoutAuth, getCurrentUser, getNomeExibicaoUsuario } from "../services/authService";

export default function Header({ toggleMenu }) {
  const [usuario, setUsuario] = useState("Usuário");
  const [setor, setSetor] = useState("Setor não informado");
  const [foto, setFoto] = useState("");

  const carregarFotoPerfil = (nomeUsuario) => {
    if (!nomeUsuario) return;
    const fotoSalva = localStorage.getItem(`foto_${nomeUsuario}`);
    setFoto(fotoSalva || "");
  };

  useEffect(() => {
    const dadosSessao = getCurrentUser();

    if (dadosSessao) {
      const nomeExibido = getNomeExibicaoUsuario(dadosSessao);
      setUsuario(nomeExibido);
      
      if (Array.isArray(dadosSessao.setores) && dadosSessao.setores.length > 0) {
        setSetor(dadosSessao.setores.join(" · "));
      } else if (dadosSessao.setor && typeof dadosSessao.setor === "string") {
        setSetor(dadosSessao.setor);
      } else {
        setSetor("Administrador");
      }

      carregarFotoPerfil(dadosSessao.usuario);

      const escutarMudancaFoto = () => {
        carregarFotoPerfil(dadosSessao.usuario);
      };
      window.addEventListener("fotoPerfilAtualizada", escutarMudancaFoto);
      return () => {
        window.removeEventListener("fotoPerfilAtualizada", escutarMudancaFoto);
      };
    }
  }, []);

  function logout() {
    logoutAuth();
    window.location.href = "/";
  }

  return (
    <header className="header">
      <div className="menu-btn" onClick={toggleMenu}>
        <FaBars />
      </div>

      <div className="header-logo">
        <img src={logo} alt="Logo WSL" />
      </div>

      <div className="user-panel">
        <div className="user-avatar" style={{ display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: "50%", width: "35px", height: "35px", flexShrink: 0 }}>
          {foto ? (
            <img src={foto} alt="Perfil" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <FaUserCircle style={{ width: "100%", height: "100%", color: "#6c757d" }} />
          )}
        </div>

        <div className="user-info">
          <span className="user-name">
            {usuario}
          </span>

          <span className="user-role">
            {setor}
          </span>
        </div>

        <button
          className="logout-btn"
          onClick={logout}
          title="Sair"
        >
          <FaSignOutAlt />
          <span>Sair</span>
        </button>
      </div>
    </header>
  );
}
