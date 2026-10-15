/**
 * Etapas de uma coleta, como o back-end envia no campo `status`
 * (StatusColeta.java). A ordem aqui é a ordem em que acontecem.
 */
export const STATUS = {
  PENDENTE: "PENDENTE",
  EM_ANDAMENTO: "EM ANDAMENTO",
  COLETADO: "COLETADO",
  EM_TRIAGEM: "EM TRIAGEM",
  DESTINADO: "DESTINADO",
};

/**
 * A coleta ainda depende do caminhão? (PENDENTE ou EM ANDAMENTO.)
 *
 * Antes as telas testavam `status !== "COLETADO"`. Com a triagem, uma coleta
 * já recolhida continuaria contando como ativa para sempre: o atalho de
 * rastreio não sumia e o coletor seguia vendo a coleta.
 */
export const ehAtiva = (status) =>
  status === STATUS.PENDENTE || status === STATUS.EM_ANDAMENTO;

/**
 * As etapas da linha do tempo que o morador acompanha. `campo` é a data que
 * vem em `coleta.etapas`.
 */
export const ETAPAS = [
  { status: STATUS.PENDENTE, rotulo: "Solicitada", campo: "solicitadaEm" },
  { status: STATUS.EM_ANDAMENTO, rotulo: "Coletor a caminho", campo: "atribuidaEm" },
  { status: STATUS.COLETADO, rotulo: "Coletada", campo: "coletadaEm" },
  { status: STATUS.EM_TRIAGEM, rotulo: "Em triagem", campo: "triagemIniciadaEm" },
  { status: STATUS.DESTINADO, rotulo: "Destinada", campo: "destinadaEm" },
];

/** Posição da etapa na linha do tempo (0 a 4), ou 0 se o status é desconhecido. */
export const indiceDaEtapa = (status) =>
  Math.max(0, ETAPAS.findIndex((etapa) => etapa.status === status));

/** Destinos possíveis ao fim da triagem (DestinoColeta.java). */
export const DESTINOS = [
  { valor: "RECICLAGEM", rotulo: "Reciclagem" },
  { valor: "REUSO", rotulo: "Reúso / doação" },
  { valor: "DESCARTE_ESPECIAL", rotulo: "Descarte especial" },
];
