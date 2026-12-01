import React from "react";
import FotosDaColeta from "../../../components/FotosDaColeta/FotosDaColeta";
import { formatarData, formatarHora } from "../../../services/agendamento";

const CARTAO =
  "w-full overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.08)]";

const TITULO_RESUMO =
  "m-0 mb-3.5 text-left text-[11px] font-bold uppercase tracking-[0.5px] text-[#999]";

function ColetaDetails({ coleta, coletado, carregando }) {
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

  const itemDoResumo = (
    icone,
    rotulo,
    valor,
    classesDoValor = "text-[#333]",
    classesDoIcone = "text-eco-700"
  ) => (
    <div className="mb-3 flex gap-3 border-b border-[#f0f0f0] pb-3 text-left last:mb-0 last:border-b-0 last:pb-0 md:mb-3.5 md:pb-3.5">
      <span className={`flex w-5 shrink-0 items-start justify-center pt-0.5 text-base ${classesDoIcone}`}>
        <i className={`fas ${icone}`} aria-hidden="true"></i>
      </span>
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
            className={`text-base transition-colors duration-[400ms] ${coletado ? "text-white" : "text-eco-700"}`}
          >
            <i
              className={`fas ${coletado ? "fa-circle-check" : "fa-check"}`}
              aria-hidden="true"
            ></i>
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

      <div className={`${CARTAO} p-4 md:p-5`}>
        <h2 className={TITULO_RESUMO}>RESUMO DA COLETA</h2>

        {itemDoResumo(
          "fa-recycle",
          "Itens:",
          coleta.tipoResiduo || coleta.descricao || "Resíduos"
        )}

        {itemDoResumo(
          "fa-location-dot",
          "Destino:",
          coleta.endereco || "Endereço não informado"
        )}

        {itemDoResumo(
          "fa-phone",
          "Contato:",
          coleta.morador?.telefone || coleta.telefone || "Telefone não informado"
        )}

        {itemDoResumo(
          coletado ? "fa-circle-check" : "fa-arrows-rotate",
          "Status:",
          rotuloDoStatus,
          coletado ? "text-eco-700" : "text-info",
          coletado ? "text-eco-700" : "text-info"
        )}

        {coleta.fotos?.length > 0 && (
          <div className="pt-3 text-left">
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