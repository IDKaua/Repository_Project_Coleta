import React, { forwardRef } from "react";
import FotosDaColeta from "../../components/FotosDaColeta/FotosDaColeta";
import { STATUS } from "../../constants/statusColeta";
import {
  BOTAO_EXCLUIR,
  BOTAO_NOVO,
  CABECALHO_CARTAO,
  CARTAO_PAINEL,
  CELULA,
  CELULA_CABECALHO,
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
  "Porte (Triagem)",
  "Agendamento",
  "Ação",
];

/**
 * Lista das coletas solicitadas pelos moradores, com a ação disponível para
 * cada uma conforme a etapa em que está:
 *
 *   Pendente      -> botão para atribuir um coletor
 *   Em andamento  -> aviso de que já existe coletor a caminho
 *   Recolhida     -> botão para iniciar a triagem
 *   Em triagem    -> botão para concluir (pede destino e peso)
 *   Destinada     -> etiqueta verde com o destino, sem ação
 *
 * Recebe uma ref porque o painel rola até esta lista depois de atribuir um
 * coletor, para a cooperativa ver o resultado da ação.
 *
 * @param {Array}    coletas           Coletas já formatadas pelo painel.
 * @param {Function} onSelectColeta    Inicia a atribuição de coletor.
 * @param {Function} onIniciarTriagem  Passa a coleta recolhida para a triagem.
 * @param {Function} onConcluirTriagem Encerra a triagem com o destino.
 * @param {Function} onExcluir         Exclui a coleta.
 */
const FilaColetas = forwardRef(({ coletas, onSelectColeta, onIniciarTriagem, onConcluirTriagem, onExcluir }, ref) => {
  /** O botão ou a etiqueta da coluna "Ação", conforme a etapa da coleta. */
  const acaoDaEtapa = (coleta) => {
    switch (coleta.codigoStatus) {
      case STATUS.PENDENTE:
        return (
          <button type="button" onClick={() => onSelectColeta(coleta.id)} className={BOTAO_NOVO}>
            Atribuir Coletor
          </button>
        );

      case STATUS.EM_ANDAMENTO:
        return (
          <span className="inline-block rounded-lg bg-[#fef3c7] px-3 py-2 text-center text-xs font-bold text-[#f59e0b]">
            Coleta em Andamento
          </span>
        );

      case STATUS.COLETADO:
        return (
          <button type="button" onClick={() => onIniciarTriagem(coleta.id)} className={BOTAO_NOVO}>
            Iniciar Triagem
          </button>
        );

      case STATUS.EM_TRIAGEM:
        return (
          <button type="button" onClick={() => onConcluirTriagem(coleta.id)} className={BOTAO_NOVO}>
            Concluir Triagem
          </button>
        );

      default:
        return (
          <span className={`${ETIQUETA} bg-[#2ecc71] text-white`}>
            {coleta.status}
            {coleta.destino ? ` · ${coleta.destino}` : ""}
          </span>
        );
    }
  };

  return (
  <section className={CARTAO_PAINEL} ref={ref}>
    <div className={CABECALHO_CARTAO}>
      <i className="fas fa-truck text-base text-eco-600"></i>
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
          {coletas.map((coleta) => {
            const corDoPorte =
              COR_DO_PORTE[coleta.porte?.toLowerCase()] ?? CORES_DA_ETIQUETA.verde;

            return (
              <tr key={coleta.id} className="hover:bg-[#f9fafb]">
                {/* data-rotulo: o nome da coluna no cartão do celular */}
                <td className={CELULA} data-rotulo="Solicitação">
                  <span className={ETIQUETA_ID}>#{coleta.id}</span>
                </td>

                <td className={CELULA} data-rotulo="Equipamento">
                  <div>
                    {coleta.tipoEquipamento}
                    <FotosDaColeta coletaId={coleta.id} fotos={coleta.fotos} />
                  </div>
                </td>
                <td className={CELULA} data-rotulo="Quantidade">{coleta.quantidade}</td>

                <td className={CELULA} data-rotulo="Porte">
                  <span className={`${ETIQUETA} ${corDoPorte}`}>{coleta.porte}</span>
                </td>

                <td className={CELULA} data-rotulo="Agendamento">{coleta.agendamento}</td>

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
                      <i className="fas fa-trash" />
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
});

FilaColetas.displayName = "FilaColetas";

export default FilaColetas;
