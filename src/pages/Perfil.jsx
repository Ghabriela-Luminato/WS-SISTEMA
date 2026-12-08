import { useState, useEffect } from "react";
import { FaUserPlus, FaTrash, FaUser, FaCamera, FaEye, FaEyeSlash } from "react-icons/fa6";
import * as authService from "../services/authService";

export default function Perfil() {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [foto, setFoto] = useState("");

  // Controle de exibição da senha para o funcionário comum
  const [verSenha, setVerSenha] = useState(false);
  const [senhaFuncionario, setSenhaFuncionario] = useState("");

  // Campos de cadastro do novo funcionário
  const [novoUsuario, setNovoUsuario] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  
  // Estado para armazenar múltiplos setores selecionados no cadastro
  const [setoresSelecionados, setSetoresSelecionados] = useState([]);

  // Campos de edição do Administrador
  const [senhaAdmin, setSenhaAdmin] = useState("");
  const [codigoAdmin, setCodigoAdmin] = useState("WS26");

  const listaSetoresDisponiveis = [
    "Administrador",
    "Ordem de Serviço",
    "Pré-impressão",
    "Impressão",
    "Corte",
    "Expedição"
  ];

  useEffect(() => {
    const carregarDados = async () => {
      let dadosSessao = authService.getCurrentUser();
      let listaUsuarios = [];

      if (dadosSessao) {
        setUsuarioLogado(dadosSessao);
        setSenhaFuncionario(dadosSessao.senha || "");
        
        const fotoSalva = dadosSessao.fotoPerfil || dadosSessao.foto_perfil || localStorage.getItem(`foto_${dadosSessao.usuario}`);
        if (fotoSalva) setFoto(fotoSalva);
        
        const ehAdmin = dadosSessao.setores?.includes("Administrador") || dadosSessao.setor === "Administrador" || ["ghabriela"].includes((authService.getNomeExibicaoUsuario(dadosSessao) || "").toLowerCase()) || ["ghabriela"].includes((dadosSessao.usuario || "").toLowerCase());
        if (ehAdmin) {
          setSenhaAdmin(dadosSessao.senha || "12");
          setCodigoAdmin(dadosSessao.codigo_admin || dadosSessao.codigoAdmin || "WS26");
        }
      }

      try {
        const usuariosSalvos = await authService.listarUsuarios();
        if (Array.isArray(usuariosSalvos) && usuariosSalvos.length > 0) {
          setUsuarios(usuariosSalvos);
        } else {
          setUsuarios(listaUsuarios);
        }
      } catch {
        setUsuarios(listaUsuarios);
      }
    };

    carregarDados();
  }, []);

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFoto(reader.result);
        localStorage.setItem(`foto_${usuarioLogado.usuario}`, reader.result);
        authService.salvarFotoPerfil(reader.result).catch(() => {});
    // DISPARA O ALARME: Avisa o sistema que a foto de perfil foi atualizada
      window.dispatchEvent(new Event("fotoPerfilAtualizada"));
    };
    reader.readAsDataURL(file);
    }
  };

  const handleSalvarPerfilAdmin = async (e) => {
    e.preventDefault();
    const listaAtualizada = usuarios.map(u => {
      if (u.usuario === usuarioLogado.usuario) {
        return { ...u, senha: senhaAdmin, codigo_admin: codigoAdmin, nomeExibicao: usuarioLogado.nomeExibicao || usuarioLogado.usuario };
      }
      return u;
    });
    
    localStorage.setItem("usuarios", JSON.stringify(listaAtualizada));
    
    const sessaoAtualizada = { ...usuarioLogado, senha: senhaAdmin, nomeExibicao: usuarioLogado.nomeExibicao || usuarioLogado.usuario };
    setUsuarioLogado(sessaoAtualizada);

    if (usuarioLogado.id) {
      try {
        await authService.atualizarUsuario(usuarioLogado.id, {
          senha: senhaAdmin,
          codigoAdmin,
          nomeExibicao: sessaoAtualizada.nomeExibicao || sessaoAtualizada.usuario,
        });
      } catch {
        // fallback local já tratado acima
      }
    }
    
    alert("Credenciais administrativas salvas com sucesso!");
  };

  const handleCheckboxChange = (setor) => {
    if (setoresSelecionados.includes(setor)) {
      setSetoresSelecionados(setoresSelecionados.filter(s => s !== setor));
    } else {
      setSetoresSelecionados([...setoresSelecionados, setor]);
    }
  };

  const handleCadastrarFuncionario = async (e) => {
    e.preventDefault();
    if (!novoUsuario || !novaSenha) return alert("Preencha o usuário e a senha!");
    if (setoresSelecionados.length === 0) return alert("Selecione ao menos um setor ou perfil para este funcionário!");

    if (usuarios.some(u => (u.usuario || "").toLowerCase() === novoUsuario.toLowerCase())) {
      return alert("Este nome de usuário já existe!");
    }

    const novoOperador = { 
      usuario: novoUsuario, 
      senha: novaSenha, 
      setores: setoresSelecionados,
      nomeExibicao: novoUsuario,
      codigoAdmin: codigoAdmin || null,
    };

    try {
      const criado = await authService.cadastrarUsuario(novoOperador);
      const novosUsuarios = [...usuarios, criado];
      setUsuarios(novosUsuarios);
      setNovoUsuario("");
      setNovaSenha("");
      setSetoresSelecionados([]);
      alert(`Usuário "${novoUsuario}" cadastrado com sucesso!`);
    } catch {
      const novosUsuarios = [...usuarios, novoOperador];
      setUsuarios(novosUsuarios);
      setNovoUsuario("");
      setNovaSenha("");
      setSetoresSelecionados([]);
      alert(`Usuário "${novoUsuario}" cadastrado com sucesso!`);
    }
  };

  const handleExcluirFuncionario = async (usuarioNome) => {
    if (["ghabriela"].includes((usuarioNome || "").toLowerCase())) return alert("Não é possível remover o administrador master!");
    if (!window.confirm(`Remover o acesso de ${usuarioNome}?`)) return;

    const usuarioSelecionado = usuarios.find((u) => u.usuario === usuarioNome);
    if (usuarioSelecionado?.id) {
      try {
        await authService.removerUsuario(usuarioSelecionado.id);
      } catch {
        // fallback local
      }
    }
    
    const filtrados = usuarios.filter(u => u.usuario !== usuarioNome);
    setUsuarios(filtrados);
  };

  if (!usuarioLogado) return <div style={{ padding: "20px" }}>Carregando dados da sessão...</div>;

  const isAdmin = usuarioLogado.setores?.includes("Administrador") || usuarioLogado.setor === "Administrador" || ["ghabriela"].includes((authService.getNomeExibicaoUsuario(usuarioLogado) || "").toLowerCase()) || ["ghabriela"].includes((usuarioLogado.usuario || "").toLowerCase());

  return (
    <div className="os-conteudo-wrapper" style={{ padding: "20px" }}>
      <div className="os-header-flex" style={{ marginBottom: "20px" }}>
        <h1 className="os-titulo-principal">Meu Perfil</h1>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
        
        {/* Painel do Usuário Logado */}
        <div style={{ background: "#fff", padding: "25px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "25px", flexWrap: "wrap" }}>
            
            <div style={{ position: "relative", width: "100px", height: "100px", borderRadius: "50%", background: "#e9ecef", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", border: "2px solid #0d6efd" }}>
              {foto ? (
                <img src={foto} alt="Perfil" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <FaUser size={40} color="#adb5bd" />
              )}
              <label htmlFor="input-foto" style={{ position: "absolute", bottom: 0, right: 0, left: 0, background: "rgba(0,0,0,0.7)", color: "#fff", textAlign: "center", padding: "3px 0", cursor: "pointer", fontSize: "0.65rem" }}>
                <FaCamera size={11} /> Alt
              </label>
              <input id="input-foto" type="file" accept="image/*" onChange={handleFotoChange} style={{ display: "none" }} />
            </div>

            <div style={{ flex: 1, minWidth: "250px" }}>
              <h2 style={{ margin: 0, color: "#212529", fontSize: "1.6rem" }}>{authService.getNomeExibicaoUsuario(usuarioLogado)}</h2>
              
              <div style={{ marginTop: "8px" }}>
                <strong style={{ fontSize: "0.85rem", color: "#6c757d", display: "block", marginBottom: "4px" }}>Setores com Acesso:</strong>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {usuarioLogado.setores ? (
                    usuarioLogado.setores.map((s, idx) => (
                      <span key={idx} style={{ background: "#e2e8f0", color: "#475569", padding: "4px 10px", borderRadius: "12px", fontSize: "0.75rem", fontWeight: "bold" }}>{s}</span>
                    ))
                  ) : (
                    <span style={{ background: "#0d6efd", color: "#fff", padding: "4px 10px", borderRadius: "12px", fontSize: "0.75rem", fontWeight: "bold" }}>{usuarioLogado.setor || "Administrador"}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid #dee2e6", margin: "20px 0" }} />

          {/* Gerenciamento de dados da própria conta para não-admins */}
          {!isAdmin && (
            <div style={{ maxWidth: "400px" }}>
              <h3 style={{ marginTop: 0, marginBottom: "15px", fontSize: "1.1rem" }}>Segurança da Conta</h3>
              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px", fontSize: "0.85rem", fontWeight: "bold" }}>Sua Senha</label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input 
                    type={verSenha ? "text" : "password"} 
                    value={senhaFuncionario} 
                    readOnly
                    style={{ width: "100%", padding: "8px 40px 8px 10px", borderRadius: "4px", border: "1px solid #ced4da", background: "#f8f9fa" }} 
                  />
                  <button 
                    type="button" 
                    onClick={() => setVerSenha(!verSenha)} 
                    style={{ position: "absolute", right: "10px", background: "none", border: "none", cursor: "pointer", color: "#6c757d" }}
                  >
                    {verSenha ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Configurações do Admin */}
        {isAdmin && (
          <div style={{ background: "#fff", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ marginTop: 0, marginBottom: "15px" }}>Alterar Credenciais de Administrador</h3>
            <form onSubmit={handleSalvarPerfilAdmin}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginBottom: "15px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontSize: "0.85rem", fontWeight: "bold" }}>Sua Senha</label>
                  <input type="password" value={senhaAdmin} onChange={(e) => setSenhaAdmin(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ced4da" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontSize: "0.85rem", fontWeight: "bold" }}>Código de Administrador</label>
                  <input type="text" value={codigoAdmin} onChange={(e) => setCodigoAdmin(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ced4da" }} />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <button 
                  type="submit" 
                  style={{ 
                    background: "#0d6efd", 
                    color: "#fff", 
                    border: "none", 
                    padding: "10px 24px", 
                    borderRadius: "4px", 
                    cursor: "pointer", 
                    fontWeight: "bold", 
                    fontSize: "0.9rem",
                    width: "auto",
                    maxWidth: "200px"
                  }}
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Painel de Gerenciamento de Contas */}
        {isAdmin && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
            
            {/* Form de Cadastro */}
            <div style={{ background: "#fff", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ marginTop: 0, marginBottom: "15px" }}><FaUserPlus /> Cadastrar Novo Funcionário</h3>
              <form onSubmit={handleCadastrarFuncionario} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontSize: "0.85rem", fontWeight: "600" }}>Usuário (Login)</label>
                  <input type="text" value={novoUsuario} onChange={(e) => setNovoUsuario(e.target.value)} placeholder="Ex: joao_corte" style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ced4da" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontSize: "0.85rem", fontWeight: "600" }}>Senha Inicial</label>
                  <input type="password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} placeholder="Digite a senha" style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ced4da" }} />
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontSize: "0.85rem", fontWeight: "600" }}>Setores Atribuídos</label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", background: "#f8f9fa", padding: "10px", borderRadius: "4px", border: "1px solid #dee2e6" }}>
                    {listaSetoresDisponiveis.map((setor, idx) => (
                      <label key={idx} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer" }}>
                        <input 
                          type="checkbox" 
                          checked={setoresSelecionados.includes(setor)} 
                          onChange={() => handleCheckboxChange(setor)} 
                        />
                        {setor}
                      </label>
                    ))}
                  </div>
                </div>

                <button type="submit" style={{ background: "#060038", color: "#fff", border: "none", padding: "10px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", marginTop: "5px" }}>Cadastrar Operador</button>
              </form>
            </div>

            {/* Lista de Funcionários Ativos - LIXEIRA AUMENTADA AQUI */}
            <div style={{ background: "#fff", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ marginTop: 0, marginBottom: "15px" }}>Funcionários Cadastrados</h3>
              <div style={{ maxHeight: "360px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
                {usuarios.length > 0 ? (
                  usuarios.map((u, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "#f8f9fa", borderRadius: "6px", borderLeft: "4px solid #0d6efd" }}>
                      <div style={{ flex: 1 }}>
                        <strong style={{ display: "block", color: "#212529" }}>{authService.getNomeExibicaoUsuario(u)}</strong>
                        <div style={{ display: "flex", gap: "3px", flexWrap: "wrap", marginTop: "5px" }}>
                          {u.setores ? (
                            u.setores.map((s, sIdx) => (
                              <span key={sIdx} style={{ fontSize: "0.7rem", background: "#e2e8f0", padding: "2px 6px", borderRadius: "4px", color: "#475569", fontWeight: "500" }}>{s}</span>
                            ))
                          ) : (
                            <span style={{ fontSize: "0.7rem", background: "#e2e8f0", padding: "2px 6px", borderRadius: "4px", color: "#475569", fontWeight: "500" }}>{u.setor || "Operador"}</span>
                          )}
                        </div>
                      </div>
                      {!( ["ghabriela"].includes((u.usuario || "").toLowerCase())) && (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", width: "50px" }}>
                          <button 
                            type="button" 
                            onClick={() => handleExcluirFuncionario(u.usuario)} 
                            style={{ 
                              background: "#080050", 
                              border: "none", 
                              color: "#ffffff", 
                              cursor: "pointer", 
                              width: "35px",      // Aumentado de 32px para 40px
                              height: "35px",     // Aumentado de 32px para 40px
                              borderRadius: "8px", 
                              display: "flex", 
                              alignItems: "center", 
                              justifyContent: "center",
                              transition: "0.2s",
                              flexShrink: 0,
                              minWidth: "40px",
                              maxWidth: "40px"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background ="#080050"}
                            onMouseLeave={(e) => e.currentTarget.style.background = "#080050"}
                            title="Excluir Usuário"
                          >
                            <FaTrash size={18} style={{ display: "block" }} /> {/* Ícone aumentado de 14 para 18 */}
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <span style={{ color: "#aaa", fontStyle: "italic" }}>Nenhum funcionário na lista.</span>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
