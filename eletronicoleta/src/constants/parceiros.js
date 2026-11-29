/**
 * Empresas parceiras, com as cores da própria marca para reproduzir a logo.
 *
 * Usadas na seção de parceiros da Home e nos cartões da Loja. O `nome` é o
 * mesmo que o back-end manda no campo `parceiro` de cada cupom.
 */
export const PARCEIROS = [
  { nome: "SESI SENAI", fundo: "#d0e8f5", texto: "#1a5a8a", rotulo: "SESI|SENAI" },
  { nome: "Gerdau", fundo: "#f5c200", texto: "#003087", rotulo: "GO GERDAU" },
  { nome: "Grau", fundo: "#5aaa3a", texto: "#ffffff", rotulo: "grau técnico" },
  { nome: "Walmart", fundo: "#ffffff", texto: "#0071ce", rotulo: "Walmart ✦" },
  { nome: "Shopee", fundo: "#ffffff", texto: "#ee4d2d", rotulo: "🛍 Shopee" },
  { nome: "C&A", fundo: "#ffffff", texto: "#003087", rotulo: "C&A" },
  { nome: "Natura", fundo: "#ffffff", texto: "#2e7d32", rotulo: "🌿 natura" },
  { nome: "Nestlé", fundo: "#ffffff", texto: "#c8102e", rotulo: "🌺 Nestlé" },
];

/** Logo de um parceiro pelo nome. Parceiro desconhecido sai com o nome puro. */
export function logoDoParceiro(nome) {
  return (
    PARCEIROS.find((parceiro) => parceiro.nome === nome) ?? {
      nome,
      fundo: "#ffffff",
      texto: "#2d8659",
      rotulo: nome,
    }
  );
}
