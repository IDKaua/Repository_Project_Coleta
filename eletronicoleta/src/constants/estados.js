/* ==========================================================================
   Unidades federativas do Brasil
   --------------------------------------------------------------------------
   Esta lista estava duplicada em dois arquivos — `ESTADOS` no cadastro e
   `UFS` no formulário de endereço —, com as mesmas 27 siglas escritas à mão
   nos dois lugares. Duas cópias da mesma verdade é uma a mais: basta alguém
   corrigir só uma para os dois formulários passarem a discordar.

   Aqui elas ficam em um lugar só, e com o nome do estado junto — o que
   permite validar a sigla de verdade e exibir o nome por extenso onde houver
   espaço (numa ficha de endereço, por exemplo).

   Ordem: alfabética por sigla, que é como o usuário procura num seletor de UF.
   ========================================================================== */

/** As 27 unidades federativas: 26 estados e o Distrito Federal. */
export const ESTADOS = [
  { uf: "AC", nome: "Acre" },
  { uf: "AL", nome: "Alagoas" },
  { uf: "AP", nome: "Amapá" },
  { uf: "AM", nome: "Amazonas" },
  { uf: "BA", nome: "Bahia" },
  { uf: "CE", nome: "Ceará" },
  { uf: "DF", nome: "Distrito Federal" },
  { uf: "ES", nome: "Espírito Santo" },
  { uf: "GO", nome: "Goiás" },
  { uf: "MA", nome: "Maranhão" },
  { uf: "MT", nome: "Mato Grosso" },
  { uf: "MS", nome: "Mato Grosso do Sul" },
  { uf: "MG", nome: "Minas Gerais" },
  { uf: "PA", nome: "Pará" },
  { uf: "PB", nome: "Paraíba" },
  { uf: "PR", nome: "Paraná" },
  { uf: "PE", nome: "Pernambuco" },
  { uf: "PI", nome: "Piauí" },
  { uf: "RJ", nome: "Rio de Janeiro" },
  { uf: "RN", nome: "Rio Grande do Norte" },
  { uf: "RS", nome: "Rio Grande do Sul" },
  { uf: "RO", nome: "Rondônia" },
  { uf: "RR", nome: "Roraima" },
  { uf: "SC", nome: "Santa Catarina" },
  { uf: "SP", nome: "São Paulo" },
  { uf: "SE", nome: "Sergipe" },
  { uf: "TO", nome: "Tocantins" },
];

/** Só as siglas — é o que os seletores de UF dos formulários exibem. */
export const SIGLAS_DAS_UFS = ESTADOS.map((estado) => estado.uf);

/**
 * Indica se a sigla informada é uma UF brasileira de verdade.
 *
 * Usada na validação: antes o formulário só conferia se o campo estava
 * preenchido, e aceitaria "XX" numerado ou colado de qualquer lugar.
 *
 * @param {string} uf Sigla a conferir, com ou sem espaços e em qualquer caixa.
 * @returns {boolean}
 */
export function ehUfValida(uf) {
  return SIGLAS_DAS_UFS.includes(uf?.trim().toUpperCase());
}

/**
 * Nome do estado por extenso, para exibir onde houver espaço.
 *
 * @param {string} uf Sigla do estado.
 * @returns {string} Nome completo, ou string vazia se a sigla não existir.
 */
export function nomeDoEstado(uf) {
  const sigla = uf?.trim().toUpperCase();
  return ESTADOS.find((estado) => estado.uf === sigla)?.nome ?? "";
}
