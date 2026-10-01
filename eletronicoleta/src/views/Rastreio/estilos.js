/* ==========================================================================
   Estilos compartilhados da tela de rastreio
   ========================================================================== */

/**
 * Cartão base da coluna da esquerda — forma e sombra, SEM cor de fundo.
 *
 * O fundo fica por conta de quem usa (`bg-white` na maioria, tons de aviso nos
 * cartões de status). Se a cor estivesse aqui, as duas classes cairiam na
 * mesma camada do Tailwind e quem venceria seria a ordem em que foram
 * geradas, não a ordem escrita no componente — foi assim que o cartão verde
 * de "tempo restante" apareceu branco.
 */
export const CARTAO =
  "w-full rounded-2xl p-4 shadow-[0_2px_12px_rgba(0,0,0,0.08)] md:px-5 md:py-[18px]";

/** Título discreto em caixa alta no topo de um cartão. */
export const SUBTITULO =
  "m-0 mb-3.5 text-[11px] font-bold uppercase tracking-[0.5px] text-[#999]";

/** Tempo restante, em destaque grande. */
export const TEMPO = "m-0 mb-1 text-[30px] font-extrabold text-eco-700 md:text-[38px]";

/** Texto de apoio abaixo do tempo. */
export const TEMPO_SUB = "m-0 text-[13px] text-[#666]";

/** Aviso de chegada do coletor, pulsando. */
export const AVISO_CHEGOU =
  "m-0 mb-1.5 animate-pulsar-chegada text-[17px] font-extrabold text-eco-700 md:text-xl";

/** Botão verde de confirmação, largura total do cartão. */
export const BOTAO_CONFIRMAR =
  "mt-3.5 w-full cursor-pointer rounded-lg border-0 bg-eco-700 p-3 text-[13px] " +
  "font-bold tracking-[0.5px] text-white shadow-[0_4px_14px_rgba(45,134,89,0.3)] " +
  "transition-all duration-[250ms] hover:-translate-y-0.5 hover:bg-[#215a44] " +
  "hover:shadow-[0_6px_20px_rgba(45,134,89,0.4)] active:translate-y-0";
