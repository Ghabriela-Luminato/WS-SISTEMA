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
  return obterLista("ordens");
}

export async function salvarOrdens(ordens) {
  if (!Array.isArray(ordens)) throw new Error("Lista de ordens inválida.");
  salvarStorage("ordens", ordens);
  return ordens;
}

export async function buscarHistorico() {
  return obterLista("historico");
}

export async function registrarHistorico(log) {
  if (!log || typeof log !== "object") throw new Error("Registro de histórico inválido.");

  const historico = obterLista("historico");
  const logSalvo = {
    ...log,
    id: log.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  };

  salvarStorage("historico", [logSalvo, ...historico]);
  return logSalvo;
}

export async function limparHistorico() {
  salvarStorage("historico", []);
  return true;
}
