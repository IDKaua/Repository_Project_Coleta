import React from "react";
import { ETAPAS, indiceDaEtapa } from "../../constants/statusColeta";

/** "14/10/2026 às 15:30", no fuso de quem está olhando. */
const formatarMomento = (instante) => {
  const momento = new Date(instante);
  const data = momento.toLocaleDateString("pt-BR");
  const hora = momento.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${data} às ${hora}`;
};

/**
 * As cinco etapas de uma coleta, da solicitação ao destino final.
 *
 * É o "acompanhe todo o processo" que a Home promete: depois que o caminhão
 * leva o material, o morador continua vendo a triagem e para onde ele foi.
 * Etapas já cumpridas ficam verdes, com a data; a atual fica destacada.
 * Coletas antigas não têm as datas: a etapa aparece sem data.
 *
 * @param {object} coleta Coleta como veio da API (status, etapas, destino, pesoKg).
 */
const LinhaDoTempo = ({ coleta }) => {
  const atual = indiceDaEtapa(coleta.status);

  return (
    <ol className="m-0 list-none p-0 text-left">
      {ETAPAS.map((etapa, indice) => {
        const cumprida = indice <= atual;
        const ehAtual = indice === atual;
        const momento = coleta.etapas?.[etapa.campo];
        const ultima = indice === ETAPAS.length - 1;

        return (
          <li key={etapa.status} className="relative flex gap-3 pb-4 last:pb-0">
            {/* Traço que liga uma bolinha à próxima */}
            {!ultima && (
              <span
                className={`absolute left-[11px] top-6 h-[calc(100%-24px)] w-0.5
                            ${indice < atual ? "bg-eco-600" : "bg-[#e5e7eb]"}`}
              />
            )}

            <span
              className={`relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px]
                          ${
                            cumprida
                              ? "bg-eco-600 text-white"
                              : "border-2 border-[#e5e7eb] bg-white text-[#9ca3af]"
                          }
                          ${ehAtual ? "ring-4 ring-eco-100" : ""}`}
            >
              {cumprida ? <i className="fas fa-check"></i> : indice + 1}
            </span>

            <div className="min-w-0 pt-0.5">
              <p className={`m-0 text-sm font-bold ${cumprida ? "text-carvao-900" : "text-[#9ca3af]"}`}>
                {etapa.rotulo}
              </p>

              {cumprida && momento && (
                <p className="m-0 text-xs text-[#6b7280]">{formatarMomento(momento)}</p>
              )}

              {/* No fim da linha, para onde o material foi */}
              {ultima && cumprida && coleta.destino && (
                <p className="m-0 mt-0.5 text-xs font-semibold text-eco-700">
                  {coleta.destino}
                  {coleta.pesoKg ? ` · ${coleta.pesoKg.toLocaleString("pt-BR")} kg` : ""}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default LinhaDoTempo;
