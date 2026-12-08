import { useCallback, useEffect, useRef, useState } from "react";
import { buscarOrdens, salvarOrdens } from "../services/osService";

const EVENTO_ORDENS_ATUALIZADAS = "ordens-atualizadas";

export function useOrdens() {
  const [ordens, setOrdens] = useState([]);
  const ordensRef = useRef([]);
  const revisaoRef = useRef(0);
  const salvamentoRef = useRef(Promise.resolve());

  const aplicarOrdens = useCallback((novasOrdens) => {
    ordensRef.current = novasOrdens;
    setOrdens(novasOrdens);
  }, []);

  const carregarOrdens = useCallback(async () => {
    const revisaoAntesDaBusca = revisaoRef.current;
    const dados = await buscarOrdens();

    // Não deixa uma busca iniciada antes de uma alteração sobrescrever a alteração local.
    if (revisaoAntesDaBusca === revisaoRef.current) {
      aplicarOrdens(dados);
    }
  }, [aplicarOrdens]);

  const atualizarOrdens = useCallback((novasOrdensOuAtualizador) => {
    const novasOrdens = typeof novasOrdensOuAtualizador === "function"
      ? novasOrdensOuAtualizador(ordensRef.current)
      : novasOrdensOuAtualizador;

    if (!Array.isArray(novasOrdens)) {
      return Promise.reject(new Error("A lista de ordens precisa ser válida."));
    }

    revisaoRef.current += 1;
    aplicarOrdens(novasOrdens);
    window.dispatchEvent(new CustomEvent("ordens-atualizando", {
      detail: { ordens: novasOrdens },
    }));

    const salvar = () => salvarOrdens(novasOrdens).then(() => {
      window.dispatchEvent(new Event(EVENTO_ORDENS_ATUALIZADAS));
    });

    salvamentoRef.current = salvamentoRef.current.then(salvar, salvar);
    return salvamentoRef.current;
  }, [aplicarOrdens]);

  useEffect(() => {
    let ativo = true;
    const atualizarSeAtivo = () => {
      if (ativo) carregarOrdens().catch(() => {});
    };

    atualizarSeAtivo();
    const intervalo = window.setInterval(atualizarSeAtivo, 3000);
    window.addEventListener(EVENTO_ORDENS_ATUALIZADAS, atualizarSeAtivo);

    return () => {
      ativo = false;
      window.clearInterval(intervalo);
      window.removeEventListener(EVENTO_ORDENS_ATUALIZADAS, atualizarSeAtivo);
    };
  }, [carregarOrdens]);

  return { ordens, atualizarOrdens };
}
