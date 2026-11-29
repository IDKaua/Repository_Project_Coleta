/* ==========================================================================
   Estilos compartilhados da área "Minha Conta"
   --------------------------------------------------------------------------
   Os três painéis (perfil, endereços e histórico) usam o mesmo cartão branco,
   o mesmo título de seção e o mesmo botão de ação. Antes isso vivia como as
   classes .conta-card, .dados-titulo e .btn-salvar num CSS de 564 linhas.

   Mantê-las aqui evita repetir a mesma sequência de utilitários em cada
   arquivo e garante que mudar o visual de um cartão mude o dos três.
   ========================================================================== */

/** Cartão branco que envolve cada painel. */
export const CARTAO =
  "mb-5 w-full max-w-[800px] rounded-[20px] border border-[#e8e8e8] bg-white " +
  "p-5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] md:p-10";

/** Título centralizado no topo de cada painel. */
export const TITULO_SECAO =
  "m-0 mb-[18px] text-center text-[15px] font-bold text-carvao-900";

/** Botão escuro de ação principal ("Salvar Alterações", "Adicionar Endereço"). */
export const BOTAO_ACAO =
  "mx-auto mt-5 block cursor-pointer rounded-lg border-0 bg-[#374151] px-6 py-2.5 " +
  "text-sm font-bold text-white transition-colors duration-200 hover:bg-[#1f2937]";
