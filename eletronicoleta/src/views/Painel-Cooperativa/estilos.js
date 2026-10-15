/* ==========================================================================
   Estilos compartilhados do painel da cooperativa
   --------------------------------------------------------------------------
   As três listas da tela (coletas, coletores e contêineres) usam o mesmo
   cartão, o mesmo cabeçalho e a mesma tabela. Reunidos aqui, mudam juntos.
   ========================================================================== */

/** Cartão branco que envolve cada lista. */
export const CARTAO_PAINEL =
  "mb-5 rounded-2xl border border-[#f1f1f1] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.05)] sm:p-6";

/** Faixa de topo do cartão: ícone, título e ação à direita. */
export const CABECALHO_CARTAO =
  "mb-[18px] flex flex-wrap items-center gap-2.5";

/** Título dentro do cabeçalho — ocupa o espaço livre entre ícone e botão. */
export const TITULO_CARTAO =
  "m-0 flex-1 text-[13px] font-extrabold uppercase tracking-[1.5px] text-carvao-800";

/** Tabela das listagens. No celular vira uma pilha de cartões (index.css,
    seção 4): cada célula precisa do atributo data-rotulo com o nome da coluna. */
export const TABELA = "tabela-cartoes w-full border-collapse text-[13px]";

/** Célula de cabeçalho da tabela. */
export const CELULA_CABECALHO =
  "border-b-2 border-[#e5e7eb] bg-[#f3f4f6] px-3.5 py-2.5 text-center text-[11px] " +
  "font-bold uppercase tracking-[0.5px] text-[#4b5563]";

/** Célula de conteúdo da tabela. */
export const CELULA =
  "border-b border-[#f3f4f6] px-3.5 py-[11px] text-center align-middle text-[#374151]";

/** Base das etiquetas coloridas (porte, nível, status). */
export const ETIQUETA =
  "rounded-md px-2.5 py-[3px] text-[11px] font-bold uppercase";

/** Cores das etiquetas, do mais leve ao mais cheio. */
export const CORES_DA_ETIQUETA = {
  verde: "bg-[#d1fae5] text-[#065f46]",
  ambar: "bg-[#fef3c7] text-[#92400e]",
  vermelho: "bg-[#fee2e2] text-[#991b1b]",
};

/** Porte da coleta → cor da etiqueta. */
export const COR_DO_PORTE = {
  pequeno: CORES_DA_ETIQUETA.verde,
  médio: CORES_DA_ETIQUETA.ambar,
  medio: CORES_DA_ETIQUETA.ambar,
  grande: CORES_DA_ETIQUETA.vermelho,
};

/** Nível de enchimento do contêiner → cor da etiqueta. */
export const COR_DO_NIVEL = {
  baixo: CORES_DA_ETIQUETA.verde,
  medio: CORES_DA_ETIQUETA.ambar,
  médio: CORES_DA_ETIQUETA.ambar,
  cheio: CORES_DA_ETIQUETA.vermelho,
};

/** Identificador da coleta (#55), em destaque verde. */
export const ETIQUETA_ID =
  "whitespace-nowrap rounded-md border border-[#bbf7d0] bg-eco-50 px-2 py-[3px] " +
  "text-[11px] font-bold text-eco-600";

/** Etiqueta informativa no canto do cabeçalho ("Atribuição e Porte"). */
export const ETIQUETA_CARTAO =
  "rounded-[20px] border border-[#bbf7d0] bg-eco-50 px-3 py-[3px] text-[11px] font-bold text-eco-600";

/** Botão verde de ação principal ("Novo Coletor", "Atribuir Coletor"). */
export const BOTAO_NOVO =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap " +
  "rounded-lg border-0 bg-[linear-gradient(135deg,#2d8659_0%,#438e44_100%)] px-4 py-2.5 " +
  "text-xs font-bold uppercase tracking-[0.5px] text-white " +
  "shadow-[0_2px_8px_rgba(45,134,89,0.3)] transition-all duration-300 " +
  "hover:-translate-y-px hover:bg-[linear-gradient(135deg,#256848_0%,#37763a_100%)] " +
  "hover:shadow-[0_4px_12px_rgba(45,134,89,0.45)] active:translate-y-0";

/** Botão vermelho de cancelamento, alinhado à direita do cabeçalho. */
export const BOTAO_CANCELAR =
  "ml-auto inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap " +
  "rounded-lg border-0 bg-[linear-gradient(135deg,#dc2626_0%,#ef4444_100%)] px-4 py-2.5 " +
  "text-xs font-bold uppercase tracking-[0.5px] text-white " +
  "shadow-[0_2px_8px_rgba(220,38,38,0.3)] transition-all duration-300 " +
  "hover:-translate-y-px hover:bg-[linear-gradient(135deg,#b91c1c_0%,#dc2626_100%)] " +
  "hover:shadow-[0_4px_12px_rgba(220,38,38,0.45)] active:translate-y-0";

/** Botão quadrado de excluir (lixeira). */
export const BOTAO_EXCLUIR =
  "inline-flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center " +
  "rounded-lg border border-[#fca5a5] bg-transparent text-[13px] text-[#dc2626] " +
  "transition-all duration-200 hover:-translate-y-px hover:border-[#ef4444] " +
  "hover:bg-[#fee2e2] hover:text-[#991b1b] hover:shadow-[0_2px_8px_rgba(220,38,38,0.25)]";

/** Linha exibida quando a listagem está vazia. */
export const CELULA_VAZIA = "p-[22px] text-center italic text-[#9ca3af]";
