import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaLock } from "react-icons/fa6";

import "../styles/auth.css";
import logo from "../assets/LOGO.png";
import * as auth from "../services/authService";

export default function Login() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [codigoAdmin, setCodigoAdmin] = useState("");
  const [mostrarCodigoAdmin, setMostrarCodigoAdmin] = useState(false);

  async function fazerLogin(e) {
    e?.preventDefault?.();

    if (!usuario || !senha) {
      alert("Preencha usuário e senha");
      return;
    }

    try {
      await auth.login(usuario.trim(), senha, codigoAdmin);
      navigate("/dashboard");
    } catch (erro) {
      alert(erro.message || "Usuário ou senha inválidos");
    }
  }

  useEffect(() => {
    let usuarios;
    try {
      usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    } catch {
      usuarios = [];
    }
    const nomeUsuario = usuario.trim().toLowerCase();
    const u = usuarios.find((x) => x.usuario?.toLowerCase() === nomeUsuario);
    
    // Verifica se o usuário focado possui cargo administrativo
    const ehAdmin = Boolean(
      ["ghabriela"].includes(nomeUsuario) ||
      (u && (u.setor === "Administrador" || u.setores?.includes("Administrador") || ["ghabriela"].includes((u.usuario || "").toLowerCase())))
    );

    setMostrarCodigoAdmin(ehAdmin);
    
    if (!ehAdmin) setCodigoAdmin("");
  }, [usuario]);

  return (
    <div className="cadastro-page">
      <div className="container">
        <div className="logo">
          <img src={logo} alt="WS" />
        </div>

        <h2>Login</h2>

        <div className="linha"></div>

        <form onSubmit={fazerLogin}>
          <div className="input-group">
            <FaUser />
            <input
              type="text"
              placeholder="Usuário"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

          <div className="input-group">
            <FaLock />
            <input
              type="password"
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          {mostrarCodigoAdmin && (
            <div className="input-group">
              <input
                type="password"
                placeholder="Código Administrador"
                value={codigoAdmin}
                onChange={(e) => setCodigoAdmin(e.target.value)}
              />
            </div>
          )}

          <button type="submit">Entrar</button>
        </form>
      </div>
    </div>
  );
}