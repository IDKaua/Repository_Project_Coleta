/* ==========================================================================
   Data e hora agendadas da coleta
   --------------------------------------------------------------------------
   A API devolve a data como "2026-05-15" e a hora como "14:30:00". Aqui elas
   viram o formato brasileiro. A data é montada à mão, sem new Date(): o
   Date lê "2026-05-15" como meia-noite em UTC, que em Maceió ainda é o dia 14.
   ========================================================================== */

/** "2026-05-15" -> "15/05/2026". Vazio quando a coleta não tem data. */
export function formatarData(data) {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

/** "14:30:00" -> "14:30". Vazio quando a coleta não tem hora. */
export function formatarHora(hora) {
  return hora ? hora.slice(0, 5) : "";
}

/**
 * "15/05/2026 às 14:30", ou null para as coletas antigas, de antes de a data
 * ter campo próprio no back-end.
 *
 * @param {object} coleta Coleta como veio da API.
 */
export function formatarAgendamento(coleta) {
  if (!coleta?.dataAgendamento) return null;

  const data = formatarData(coleta.dataAgendamento);
  const hora = formatarHora(coleta.horaAgendamento);
  return hora ? `${data} às ${hora}` : data;
}

/** A data de hoje no formato do campo de data ("2026-05-15"), no fuso local. */
export function hojeNoFormatoDoCampo() {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}
