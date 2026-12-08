let usuarioAtual = null;
let usuariosCache = [];

function normalizarTexto(valor) {
  return String(valor || "").trim().toLowerCase();
}

function lerStorage(chave) {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function escreverStorage(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch (erro) {
    throw new Error("Não foi possível salvar os dados no navegador. Verifique o espaço disponível.", { cause: erro });
  }
}

function getNomeExibicao(usuarioPersistido) {
  const nomeBase = usuarioPersistido?.nomeExibicao || usuarioPersistido?.nome_exibicao || usuarioPersistido?.nome || usuarioPersistido?.usuario || "";
  const usuarioTexto = usuarioPersistido?.usuario || usuarioPersistido?.username || usuarioPersistido?.name || "";
  const nomeNormalizado = normalizarTexto(usuarioTexto || nomeBase || "");

  if (nomeNormalizado === "ghabriela") {
    return "GHABRIELA";
  }

  return nomeBase || usuarioTexto || "Usuário";
}

function getCodigoAdmin(usuarioPersistido) {
  const codigo = usuarioPersistido?.codigo_admin || usuarioPersistido?.codigoAdmin || "";
  return typeof codigo === "string" ? codigo.trim() : "";
}

const USUARIO_ADMIN_PADRAO = {
  id: "fallback-admin",
  usuario: "ghabriela",
  senha: "12",
  setores: ["Administrador"],
  setor: "Administrador",
  nome_exibicao: "Administrador",
  codigo_admin: "WS26",
  ativo: true,
  criado_em: new Date().toISOString(),
};

function lerUsuariosLocais() {
  try {
    const dados = lerStorage("usuarios") || "[]";
    const usuarios = JSON.parse(dados);
    if (!Array.isArray(usuarios)) return [USUARIO_ADMIN_PADRAO];

    const temAdmin = usuarios.some((item) => normalizarTexto(item.usuario) === USUARIO_ADMIN_PADRAO.usuario);
    return temAdmin ? usuarios : [USUARIO_ADMIN_PADRAO, ...usuarios];
  } catch {
    return [USUARIO_ADMIN_PADRAO];
  }
}

function salvarUsuariosLocais(usuarios) {
  if (!Array.isArray(usuarios)) throw new Error("Lista de usuários inválida.");
  escreverStorage("usuarios", JSON.stringify(usuarios));
}

function lerSessaoLocal() {
  try {
    const dados = lerStorage("usuarioAtual");
    return dados ? JSON.parse(dados) : null;
  } catch {
    return null;
  }
}

function salvarSessaoLocal(usuarioPersistido) {
  escreverStorage("usuarioAtual", JSON.stringify(usuarioPersistido));
}

function normalizarUsuario(usuarioPersistido) {
  if (!usuarioPersistido) return null;

  const setores = Array.isArray(usuarioPersistido.setores)
    ? usuarioPersistido.setores
    : (usuarioPersistido.setor ? [usuarioPersistido.setor] : []);
  const ehAdmin = setores.includes("Administrador") || usuarioPersistido.setor === "Administrador";
  const codigoAdmin = getCodigoAdmin(usuarioPersistido) || (ehAdmin ? "WS26" : "");

  return {
    ...usuarioPersistido,
    usuario: usuarioPersistido.usuario || usuarioPersistido.username || usuarioPersistido.name || "",
    nomeExibicao: getNomeExibicao(usuarioPersistido),
    codigo_admin: codigoAdmin,
    codigoAdmin,
    setores,
    setor: usuarioPersistido.setor || (setores[0] || null),
  };
}

function salvarSessao(usuarioPersistido) {
  usuarioAtual = normalizarUsuario(usuarioPersistido);
  if (usuarioAtual) {
    salvarSessaoLocal(usuarioAtual);
  } else {
    try {
      localStorage.removeItem("usuarioAtual");
    } catch {
      // Sessão já está vazia em memória.
    }
  }
  return usuarioAtual;
}

function buscarUsuarioPorLogin(usuarios, usuarioInformado) {
  const loginDesejado = normalizarTexto(usuarioInformado);
  if (!loginDesejado) return null;

  return (usuarios || []).find((item) => {
    const nomeUsuario = normalizarTexto(item.usuario || item.username || item.name || "");
    return nomeUsuario === loginDesejado;
  }) || null;
}

function sincronizarCacheUsuarios() {
  usuariosCache = lerUsuariosLocais().map(normalizarUsuario);
  salvarUsuariosLocais(usuariosCache);
  return usuariosCache;
}

export function setAuthenticatedUser(usuarioPersistido) {
  return salvarSessao(usuarioPersistido);
}

export function getCurrentUser() {
  if (!usuarioAtual) {
    usuarioAtual = normalizarUsuario(lerSessaoLocal());
  }
  return usuarioAtual;
}

export async function login(usuario, senha, codigoAdmin) {
  const usuariosLocais = sincronizarCacheUsuarios();
  const usuarioLocal = buscarUsuarioPorLogin(usuariosLocais, usuario);

  if (!usuarioLocal || usuarioLocal.senha !== senha || usuarioLocal.ativo === false) {
    throw new Error("Usuário ou senha inválidos");
  }

  const ehAdmin = usuarioLocal.setores?.includes("Administrador") || usuarioLocal.setor === "Administrador";
  const codigoInformado = String(codigoAdmin || "").trim().toUpperCase();
  const codigoSalvo = String(getCodigoAdmin(usuarioLocal) || "WS26").trim().toUpperCase();

  if (ehAdmin && (!codigoInformado || codigoInformado !== codigoSalvo)) {
    throw new Error("Código administrador inválido");
  }

  const sessao = salvarSessao(usuarioLocal);
  return { sucesso: true, usuario: sessao };
}

export async function listarUsuarios() {
  return sincronizarCacheUsuarios();
}

export async function cadastrarUsuario(payload) {
  if (!payload?.usuario || !payload?.senha) throw new Error("Usuário e senha são obrigatórios.");

  const usuariosLocais = sincronizarCacheUsuarios();
  const usuarioJaExiste = usuariosLocais.some((u) => normalizarTexto(u.usuario) === normalizarTexto(payload.usuario));
  if (usuarioJaExiste) throw new Error("Este nome de usuário já existe.");

  const usuarioCriado = normalizarUsuario({
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...payload,
    nome_exibicao: payload.nomeExibicao || payload.nome_exibicao || payload.usuario,
    ativo: true,
    criado_em: new Date().toISOString(),
  });

  usuariosCache = [usuarioCriado, ...usuariosLocais];
  salvarUsuariosLocais(usuariosCache);
  return usuarioCriado;
}

export async function atualizarUsuario(id, payload) {
  const usuariosLocais = sincronizarCacheUsuarios();
  usuariosCache = usuariosLocais.map((u) =>
    u.id === id
      ? normalizarUsuario({
          ...u,
          ...payload,
          nome_exibicao: payload.nomeExibicao || payload.nome_exibicao || u.nome_exibicao || u.usuario,
        })
      : u
  );

  salvarUsuariosLocais(usuariosCache);

  const usuarioAtualizado = usuariosCache.find((u) => u.id === id) || null;
  if (usuarioAtual && usuarioAtual.id === id) {
    salvarSessao(usuarioAtualizado);
  }

  return usuarioAtualizado;
}

export async function removerUsuario(id) {
  usuariosCache = sincronizarCacheUsuarios().filter((u) => u.id !== id);
  salvarUsuariosLocais(usuariosCache);
  return true;
}

export function logout() {
  usuarioAtual = null;
  try {
    localStorage.removeItem("usuarioAtual");
  } catch {
    // Sessão já foi encerrada em memória.
  }
}

export async function salvarFotoPerfil(base64Foto) {
  if (!usuarioAtual?.id) return null;

  const usuarioAtualizado = {
    ...usuarioAtual,
    foto_perfil: base64Foto,
  };

  await atualizarUsuario(usuarioAtual.id, usuarioAtualizado);
  return salvarSessao(usuarioAtualizado);
}

export async function carregarSessao(usuarioId) {
  if (!usuarioId) return null;

  const usuariosLocais = sincronizarCacheUsuarios();
  const usuarioLocal = usuariosLocais.find((item) => item.id === usuarioId);
  const sessao = normalizarUsuario(usuarioLocal || lerSessaoLocal());

  if (sessao) salvarSessao(sessao);
  return sessao;
}

export function verificarLogin() {
  return getCurrentUser();
}

export function getCachedUsers() {
  return usuariosCache;
}

export function getNomeExibicaoUsuario(usuarioPersistido) {
  return getNomeExibicao(usuarioPersistido);
}
