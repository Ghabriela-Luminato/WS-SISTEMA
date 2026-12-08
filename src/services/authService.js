import { supabase } from "../lib/supabase";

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
  let usuariosLocais = sincronizarCacheUsuarios();

  if (supabase) {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*");

    if (!error && Array.isArray(data)) {
      const usuariosRemotos = data.map((item) => normalizarUsuario({
        id: item.id,
        usuario: item.usuario,
        senha: item.senha,
        setores: item.setores,
        setor: item.setor,
        nome_exibicao: item.nome_exibicao,
        codigo_admin: item.codigo_admin,
        foto_perfil: item.foto_perfil,
        ativo: item.ativo,
        criado_em: item.criado_em,
      }));

      if (usuariosRemotos.length > 0) usuariosLocais = usuariosRemotos;
    }
  }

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
  if (!supabase) return sincronizarCacheUsuarios();

  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .order("criado_em", { ascending: false });

  if (error) return sincronizarCacheUsuarios();

  const usuariosRemotos = (data || []).map((item) => normalizarUsuario({
    id: item.id,
    usuario: item.usuario,
    senha: item.senha,
    setores: item.setores,
    setor: item.setor,
    nome_exibicao: item.nome_exibicao,
    codigo_admin: item.codigo_admin,
    foto_perfil: item.foto_perfil,
    ativo: item.ativo,
    criado_em: item.criado_em,
  }));

  usuariosCache = usuariosRemotos.length > 0
    ? usuariosRemotos
    : lerUsuariosLocais().map(normalizarUsuario);
  salvarUsuariosLocais(usuariosCache);
  return usuariosCache;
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

  if (supabase) {
    const { error } = await supabase.from("usuarios").insert({
      id: usuarioCriado.id,
      usuario: usuarioCriado.usuario,
      senha: usuarioCriado.senha,
      setores: usuarioCriado.setores,
      setor: usuarioCriado.setor,
      nome_exibicao: usuarioCriado.nome_exibicao,
      codigo_admin: usuarioCriado.codigo_admin,
      foto_perfil: usuarioCriado.foto_perfil || null,
      ativo: usuarioCriado.ativo,
      criado_em: usuarioCriado.criado_em,
    });
    if (error) throw new Error("Usuário criado localmente, mas não foi possível salvá-lo no banco de dados.");
  }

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

  if (supabase && usuarioAtualizado) {
    const { error } = await supabase.from("usuarios").upsert({
      id: usuarioAtualizado.id,
      usuario: usuarioAtualizado.usuario,
      senha: usuarioAtualizado.senha,
      setores: usuarioAtualizado.setores,
      setor: usuarioAtualizado.setor,
      nome_exibicao: usuarioAtualizado.nome_exibicao,
      codigo_admin: usuarioAtualizado.codigo_admin,
      foto_perfil: usuarioAtualizado.foto_perfil || null,
      ativo: usuarioAtualizado.ativo,
      criado_em: usuarioAtualizado.criado_em,
    });
    if (error) throw new Error("Não foi possível atualizar o usuário no banco de dados.");
  }

  if (usuarioAtual && usuarioAtual.id === id) {
    salvarSessao(usuarioAtualizado);
  }

  return usuarioAtualizado;
}

export async function removerUsuario(id) {
  usuariosCache = sincronizarCacheUsuarios().filter((u) => u.id !== id);
  salvarUsuariosLocais(usuariosCache);

  if (supabase) {
    const { error } = await supabase.from("usuarios").delete().eq("id", id);
    if (error) throw new Error("Não foi possível remover o usuário no banco de dados.");
  }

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
