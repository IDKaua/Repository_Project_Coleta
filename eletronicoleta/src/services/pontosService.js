/* ==========================================================================
   Pontos do morador
   --------------------------------------------------------------------------
   Quem calcula e credita é o back-end, quando a coleta é finalizada. Aqui só
   se busca o saldo e o extrato para mostrar.

   Antes tudo isto ficava no localStorage: trocar de navegador zerava o saldo,
   e qualquer um editava o número pelo console.
   ========================================================================== */

import { requisitar, rotas } from "./api";

/** Chave onde fica quais lançamentos já viraram aviso na tela. */
const CHAVE_AVISADOS = "ecotech_creditos_avisados";

const pontosService = {
  /**
   * Saldo e extrato de quem está logado.
   * @returns {Promise<{saldo: number, lancamentos: Array}>}
   */
  buscar: () => requisitar(rotas.pontos()),

  /** 1500 -> "1.500 PTS" */
  formatarPontos: (valor) => new Intl.NumberFormat("pt-BR").format(valor) + " PTS",

  /** Data do lançamento, no formato brasileiro. */
  formatarData: (instante) => new Date(instante).toLocaleDateString("pt-BR"),

  /**
   * Dos créditos recebidos, os que ainda não foram avisados neste navegador.
   * As trocas na loja ficam de fora: quem trocou já viu a confirmação.
   * Só serve para não repetir o aviso de "você ganhou pontos"; o saldo em si
   * vem sempre do servidor.
   *
   * Na primeira vez que roda num navegador, marca tudo como avisado sem
   * avisar, para não despejar o histórico inteiro de uma vez.
   */
  separarNovos: (todos) => {
    const lancamentos = todos.filter((lancamento) => lancamento.tipo === "CREDITO");

    let avisados = null;
    try {
      avisados = JSON.parse(localStorage.getItem(CHAVE_AVISADOS));
    } catch {
      avisados = null;
    }

    const primeiraVez = !Array.isArray(avisados);
    const jaAvisados = new Set(primeiraVez ? [] : avisados);
    const novos = primeiraVez ? [] : lancamentos.filter((l) => !jaAvisados.has(l.id));

    try {
      localStorage.setItem(CHAVE_AVISADOS, JSON.stringify(lancamentos.map((l) => l.id)));
    } catch {
      // Sem localStorage o aviso pode repetir; os pontos não mudam por isso
    }

    return novos;
  },
};

export default pontosService;
