import React from "react";
import FotosDaColeta from "../../components/FotosDaColeta/FotosDaColeta";
import { STATUS } from "../../constants/statusColeta";
import {
  BOTAO_EXCLUIR,
  BOTAO_NOVO,
  CABECALHO_CARTAO,
  CARTAO_PAINEL,
  CELULA,
  CELULA_CABECALHO,
  CELULA_VAZIA,
  COR_DO_PORTE,
  CORES_DA_ETIQUETA,
  ETIQUETA,
  ETIQUETA_CARTAO,
  ETIQUETA_ID,
  TABELA,
  TITULO_CARTAO,
} from "./estilos";

const COLUNAS = [
  "ID Solicitação",
  "Tipo Equipamento",
  "Quantidade",
  "Porte",
  "Agendamento",
  "Status / Coletor",
  "Ação",
];

const FilaColetas = ({ coletas, onSelectColeta, onExcluir }) => {
  const statusEColetor = (coleta) => {
    switch (coleta.codigoStatus) {
      case STATUS.PENDENTE:
        return (
          <div className="flex flex-col items-center gap-1">
            <span className={`${ETIQUETA} bg-[#f3f4f6] text-[#4b5563]`}>
              <i className="fas fa-clock mr-1" aria-hidden="true"></i>
              Pendente
            </span>
            <span className="text-[11px] text-[#9ca3af]">Sem coletor</span>
          </div>
        );

      case STATUS.EM_ANDAMENTO:
        return (
          <div className="flex flex-col items-center gap-1">
            <span className={`${ETIQUETA} ${CORES_DA_ETIQUETA.ambar}`}>
              <i className="fas fa-truck mr-1" aria-hidden="true"></i>
              Em andamento
            </span>
            {coleta.coletorAtribuido && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-carvao-800">
                <i className="fas fa-user text-[10px] text-eco-600" aria-hidden="true"></i>
                {coleta.coletorAtribuido}
                {coleta.placaColetor ? ` · ${coleta.placaColetor}` : ""}
              </span>
            )}
          </div>
        );

      case STATUS.COLETADO:
      case STATUS.EM_TRIAGEM:
      case STATUS.DESTINADO:
        return (
          <div className="flex flex-col items-center gap-1">
            <span className={`${ETIQUETA} ${CORES_DA_ETIQUETA.verde}`}>
              <i className="fas fa-check-circle mr-1" aria-hidden="true"></i>
              Coleta Concluída
            </span>
            {coleta.coletorAtribuido && (
              <span className="text-[11px] text-[#6b7280]">
                {coleta.coletorAtribuido}
              </span>
            )}
          </div>
        );

      default:
        return (
          <span className={`${ETIQUETA} bg-[#f3f4f6] text-[#4b5563]`}>
            {coleta.status}
          </span>
        );
    }
  };

  const acaoDaEtapa = (coleta) => {
    switch (coleta.codigoStatus) {
      case STATUS.PENDENTE:
        return (
          <button
            type="button"
            onClick={() => onSelectColeta(coleta)}
            className={BOTAO_NOVO}
          >
            <i className="fas fa-user-plus" aria-hidden="true"></i>
            Atribuir Coletor
          </button>
        );

      case STATUS.EM_ANDAMENTO:
        return (
          <button
            type="button"
            onClick={() => onSelectColeta(coleta)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg
                       border border-[#d1d5db] bg-white px-3 py-2 text-xs font-bold text-[#374151]
                       transition-colors duration-200 hover:border-eco-600 hover:text-eco-600"
          >
            <i className="fas fa-arrows-rotate" aria-hidden="true"></i>
            Trocar Coletor
          </button>
        );

      default:
        return null;
    }
  };

  return (
    <section className={CARTAO_PAINEL}>
      <div className={CABECALHO_CARTAO}>
        <i className="fas fa-truck text-base text-eco-600" aria-hidden="true"></i>
        <h3 className={TITULO_CARTAO}>Fila de Coletas a Receber</h3>
        <span className={ETIQUETA_CARTAO}>Atribuição e Porte</span>
      </div>

      <div className="overflow-x-auto">
        <table className={TABELA}>
          <thead>
            <tr>
              {COLUNAS.map((coluna) => (
                <th key={coluna} className={CELULA_CABECALHO}>
                  {coluna}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {coletas.length === 0 && (
              <tr>
                <td className={CELULA_VAZIA} colSpan={COLUNAS.length}>
                  Nenhuma coleta na fila no momento. Aceite uma solicitação no mural acima.
                </td>
              </tr>
            )}

            {coletas.map((coleta) => {
              const corDoPorte =
                COR_DO_PORTE[coleta.porte?.toLowerCase()] ?? CORES_DA_ETIQUETA.verde;

              return (
                <tr key={coleta.id} className="hover:bg-[#f9fafb]">
                  <td className={CELULA} data-rotulo="Solicitação">
                    <span className={ETIQUETA_ID}>#{coleta.id}</span>
                  </td>

                  <td className={CELULA} data-rotulo="Equipamento">
                    <div>
                      {coleta.tipoEquipamento}
                      <FotosDaColeta coletaId={coleta.id} fotos={coleta.fotos} />
                    </div>
                  </td>

                  <td className={CELULA} data-rotulo="Quantidade">
                    {coleta.quantidade}
                  </td>

                  <td className={CELULA} data-rotulo="Porte">
                    <span className={`${ETIQUETA} ${corDoPorte}`}>{coleta.porte}</span>
                  </td>

                  <td className={CELULA} data-rotulo="Agendamento">
                    {coleta.agendamento}
                  </td>

                  <td className={CELULA} data-rotulo="Status / Coletor">
                    {statusEColetor(coleta)}
                  </td>

                  <td className={CELULA}>
                    <div className="flex items-center justify-center gap-2.5">
                      {acaoDaEtapa(coleta)}

                      <button
                        type="button"
                        title="Excluir coleta"
                        onClick={() => {
                          if (window.confirm(`Deseja excluir a coleta #${coleta.id}?`)) {
                            onExcluir(coleta.id);
                          }
                        }}
                        className={BOTAO_EXCLUIR}
                      >
                        <i className="fas fa-trash" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default FilaColetas;