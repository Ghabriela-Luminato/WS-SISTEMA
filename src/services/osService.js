import { supabase } from "../lib/supabase";

function lerStorage(key, fallback = []) {
  try {
    const texto = localStorage.getItem(key);
    if (!texto) return fallback;

    const dados = JSON.parse(texto);
    return dados ?? fallback;
  } catch {
    return fallback;
  }
}

function salvarStorage(key, valor) {
  try {
    localStorage.setItem(key, JSON.stringify(valor));
  } catch (erro) {
    throw new Error("Não foi possível salvar os dados no navegador. Verifique o espaço disponível.", { cause: erro });
  }
}

function obterLista(key) {
  const dados = lerStorage(key, []);
  return Array.isArray(dados) ? dados : [];
}

export async function buscarOrdens() {
  if (!supabase) return obterLista("ordens");

  const { data, error } = await supabase
    .from("ordens")
    .select("dados")
    .order("atualizado_em", { ascending: false });

  if (error) return obterLista("ordens");
  const ordens = (data || []).map((item) => item.dados).filter(Boolean);
  salvarStorage("ordens", ordens);
  return ordens;
}

export async function salvarOrdens(ordens) {
  if (!Array.isArray(ordens)) throw new Error("Lista de ordens inválida.");
  salvarStorage("ordens", ordens);

  if (!supabase) return ordens;

  await supabase.from("ordens").delete().neq("id", "");
  if (ordens.length > 0) {
    const registros = ordens.map((ordem, index) => ({
      id: ordem.id || ordem.codigo || `ordem-${index}-${Date.now()}`,
      dados: ordem,
    }));

    const { error } = await supabase.from("ordens").upsert(registros);
    if (error) throw new Error("Não foi possível salvar as ordens no banco de dados.");
  }

  return ordens;
}

export async function buscarHistorico() {
  if (!supabase) return obterLista("historico");

  const { data, error } = await supabase
    .from("historico")
    .select("dados")
    .order("criado_em", { ascending: false });

  if (error) return obterLista("historico");
  const historico = (data || []).map((item) => item.dados).filter(Boolean);
  salvarStorage("historico", historico);
  return historico;
}

export async function registrarHistorico(log) {
  if (!log || typeof log !== "object") throw new Error("Registro de histórico inválido.");

  const logSalvo = {
    ...log,
    id: log.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  };

  const historico = obterLista("historico");
  salvarStorage("historico", [logSalvo, ...historico]);

  if (supabase) {
    const { error } = await supabase.from("historico").insert({
      id: logSalvo.id,
      dados: logSalvo,
    });
    if (error) throw new Error("Não foi possível registrar a atividade no banco de dados.");
  }

  return logSalvo;
}

export async function limparHistorico() {
  salvarStorage("historico", []);
  if (supabase) {
    const { error } = await supabase.from("historico").delete().neq("id", "");
    if (error) throw new Error("Não foi possível limpar o histórico no banco de dados.");
  }
  return true;
}
