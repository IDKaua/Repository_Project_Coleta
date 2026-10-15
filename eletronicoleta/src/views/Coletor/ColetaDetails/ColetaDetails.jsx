import React from "react";
import FotosDaColeta from "../../../components/FotosDaColeta/FotosDaColeta";
import { formatarData, formatarHora } from "../../../services/agendamento";

/** Cartão branco base dos dois blocos desta coluna. */
const CARTAO =
  "w-full overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.08)]";

/** Título discreto do bloco "Resumo da coleta". */
const TITULO_RESUMO =
  "m-0 mb-3.5 text-[11px] font-bold uppercase tracking-[0.5px] text-[#999]";

/**
 * Coluna com as instruções da coleta e o resumo do que será recolhido.
 *
 * Tem dois estados bem diferentes: antes da coleta mostra o dia e a hora que o
 * morador agendou num cartão verde-claro; depois de concluída o cartão vira
 * verde forte com a mensagem de parabéns.
 *
 * @param {object}  coleta     Coleta atribuída, ou null.
 * @param {boolean} coletado   Verdadeiro depois que o coletor chega ao destino.
 * @param {boolean} carregando Indica que a busca na API ainda não terminou.
 */
function ColetaDetails({ coleta, coletado, carregando }) {
  /** Bloco de resumo exibido nos estados sem coleta carregada. */
  const resumoVazio = (mensagem) => (
    <div className="flex w-full flex-col gap-4">
      <div className={`${CARTAO} p-4 md:p-5`}>
        <h2 className={TITULO_RESUMO}>RESUMO DA COLETA</h2>
        <p>{mensagem}</p>
      </div>
    </div>
  );

  if (carregando) return resumoVazio("Carregando dados da coleta...");
  if (!coleta) return resumoVazio("Nenhuma coleta atribuída no momento.");

  const rotuloDoStatus = coletado
    ? "Coletado"
    : coleta.status === "EM ANDAMENTO"
    ? "Em rota"
    : coleta.status || "Pendente";

  /** Uma linha do resumo: ícone, rótulo e valor. */
  const itemDoResumo = (icone, rotulo, valor, classesDoValor = "text-[#333]") => (
    <div className="mb-3 flex gap-3 border-b border-[#f0f0f0] pb-3 last:mb-0 last:border-b-0 last:pb-0 md:mb-3.5 md:pb-3.5">
      <span className="flex shrink-0 items-start pt-0.5 text-lg">{icone}</span>
      <div className="min-w-0 flex-1">
        <p className="m-0 mb-[3px] text-[11px] font-semibold uppercase tracking-[0.3px] text-[#999]">
          {rotulo}
        </p>
        <p className={`m-0 break-words text-[13px] font-semibold ${classesDoValor}`}>
          {valor}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex w-full flex-col gap-4">
      {/* ---------- Instruções / conclusão ---------- */}
      <div
        className={`${CARTAO} p-4 transition-[background,border-color] duration-500 md:p-5
                    ${
                      coletado
                        ? "border border-eco-700 bg-[linear-gradient(135deg,#2d8659_0%,#1e6b47_100%)]"
                        : "border border-eco-300 bg-[#f0faf4]"
                    }`}
      >
        <div className="mb-3 flex items-center gap-2.5">
          <span
            className={`text-lg transition-colors duration-[400ms] ${coletado ? "text-white" : "text-eco-700"}`}
          >
            {coletado ? "🎉" : "✓"}
          </span>
          <h2
            className={`m-0 text-[13px] font-bold tracking-[0.5px] transition-colors duration-[400ms]
                        ${coletado ? "text-white" : "text-eco-700"}`}
          >
            {coletado ? "COLETA CONCLUÍDA" : "INSTRUÇÕES"}
          </h2>
        </div>

        <div className="text-center">
          {coletado ? (
            <>
              <p className="m-0 mb-1.5 animate-surgir-saltando text-[17px] font-extrabold text-white md:text-xl">
                Você coletou a coleta!!
              </p>
              <p className="m-0 animate-surgir-saltando text-[13px] text-white/85 [animation-delay:0.1s]">
                Ótimo trabalho!
              </p>
            </>
          ) : (
            <>
              <p className="m-0 mb-1 text-xs text-[#666]">
                {coleta.dataAgendamento
                  ? `Agendada para ${formatarData(coleta.dataAgendamento)}`
                  : "Horário da coleta:"}
              </p>
              <p className="m-0 text-[26px] font-bold text-eco-700 md:text-[30px]">
                {formatarHora(coleta.horaAgendamento) || "A combinar"}
              </p>
            </>
          )}
        </div>
      </div>

      {/* ---------- Resumo ---------- */}
      <div className={`${CARTAO} p-4 md:p-5`}>
        <h2 className={TITULO_RESUMO}>RESUMO DA COLETA</h2>

        {itemDoResumo(
          "♻️",
          "Itens:",
          coleta.tipoResiduo || coleta.descricao || "Resíduos"
        )}

        {itemDoResumo("📍", "Destino:", coleta.endereco || "Endereço não informado")}

        {itemDoResumo(
          "📞",
          "Contato:",
          coleta.morador?.telefone || coleta.telefone || "Telefone não informado"
        )}

        {itemDoResumo(
          coletado ? "✅" : "🔄",
          "Status:",
          rotuloDoStatus,
          coletado ? "text-eco-700" : "text-info"
        )}

        {/* O que o morador fotografou: o coletor sabe o que vai buscar */}
        {coleta.fotos?.length > 0 && (
          <div className="pt-3">
            <p className="m-0 mb-1 text-[11px] font-semibold uppercase tracking-[0.3px] text-[#999]">
              Fotos do material:
            </p>
            <FotosDaColeta coletaId={coleta.id} fotos={coleta.fotos} tamanho="medio" />
          </div>
        )}
      </div>
    </div>
  );
}

export default ColetaDetails;
