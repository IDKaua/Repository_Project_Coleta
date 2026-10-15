/* ==========================================================================
   Estilos compartilhados da conta da cooperativa
   --------------------------------------------------------------------------
   Os três painéis (perfil, histórico e dados operacionais) compartilham o
   título de seção e a tabela. O restante é específico de cada um.
   ========================================================================== */

/** Título centralizado no topo de cada painel. */
export const TITULO_SECAO =
  "m-0 mb-5 text-center text-[15px] font-bold text-carvao-900";

/** Botão escuro de ação principal. */
export const BOTAO_SALVAR =
  "mx-auto mt-5 block cursor-pointer rounded-lg border-0 bg-[#374151] px-7 py-[11px] " +
  "text-sm font-bold text-white transition-colors duration-200 hover:bg-[#1f2937]";

/** Tabela do histórico de coletas. No celular vira uma pilha de cartões
    (index.css, seção 4): cada célula precisa do atributo data-rotulo. */
export const TABELA = "tabela-cartoes mt-2 w-full border-collapse text-sm";

/** Cabeçalho da tabela. */
export const CELULA_CABECALHO =
  "border-b-2 border-[#e5e7eb] px-3.5 py-2.5 text-left text-[11px] font-bold " +
  "uppercase tracking-[0.5px] text-[#6b7280]";

/** Célula de conteúdo da tabela. */
export const CELULA =
  "border-b border-[#f3f4f6] px-3.5 py-3 align-middle text-[#374151]";
