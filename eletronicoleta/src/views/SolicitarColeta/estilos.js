/* ==========================================================================
   Estilos compartilhados da tela "Solicitar Coleta"
   --------------------------------------------------------------------------
   Os quatro blocos da tela (fotos, informações do lixo, mapa e agendamento)
   usam o mesmo cartão branco e os mesmos campos. Reunir as classes aqui evita
   repetir a sequência em cada arquivo.

   Antes isso vivia em dois CSS (SolicitarColeta.css e FormColeta.css) com
   `!important` em quase toda regra — sinal de que estavam brigando com o CSS
   de outras telas. Com as classes locais ao componente, a disputa acaba e
   nenhum `!important` é necessário.
   ========================================================================== */

/** Cartão branco padrão da tela. */
export const CARTAO_COLETA =
  "w-full rounded-2xl border border-[#f1f1f1] bg-white p-7 text-[#333] " +
  "shadow-[0_10px_25px_rgba(0,0,0,0.06)]";

/**
 * Campo de texto e seleção da tela.
 *
 * Vem da regra `input, select` que estava sem escopo no FormColeta.css e
 * estilizava os campos do sistema inteiro. Agora é aplicada campo a campo.
 */
export const CAMPO_SIMPLES =
  "w-full rounded-lg border border-[#ddd] bg-white p-3 text-sm text-[#333]";

/** Caixa cinza com o ícone à esquerda de um campo (data, hora, endereço). */
export const CAIXA_DO_ICONE =
  "flex h-full min-w-[45px] items-center justify-center border-r border-[#d1d5db] " +
  "bg-[#e5e7eb] text-[13px] font-semibold uppercase text-[#4b5563]";

/** Contêiner que junta a caixa do ícone e o campo numa peça só. */
export const CAMPO_COM_ICONE =
  "mb-2.5 flex items-center overflow-hidden rounded-lg border border-[#ddd] bg-white";
