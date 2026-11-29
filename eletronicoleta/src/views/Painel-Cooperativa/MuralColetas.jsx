import React, { useState } from "react";
import FotosDaColeta from "../../components/FotosDaColeta/FotosDaColeta";
import {
  BOTAO_CANCELAR,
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
  "Porte (Triagem)",
  "Agendamento",
  "Ação",
];

/** Cabeçalho da tabela, igual ao da fila, para as duas listas combinarem. */
const Cabecalho = () => (
  <thead>
    <tr>
      {COLUNAS.map((coluna) => (
        <th key={coluna} className={CELULA_CABECALHO}>
          {coluna}
        </th>
      ))}
    </tr>
  </thead>
);

/** As cinco primeiras colunas, que são iguais nas duas listas. */
const ColunasDaColeta = ({ coleta }) => {
  const corDoPorte =
    COR_DO_PORTE[coleta.porte?.toLowerCase()] ?? CORES_DA_ETIQUETA.verde;

  return (
    <>
      {/* data-rotulo: o nome da coluna que aparece no cartão do celular */}
      <td className={CELULA} data-rotulo="Solicitação">
        <span className={ETIQUETA_ID}>#{coleta.id}</span>
      </td>
      <td className={CELULA} data-rotulo="Equipamento">
        <div>
          {coleta.tipoEquipamento}
          {/* As fotos ajudam a decidir se vale aceitar */}
          <FotosDaColeta coletaId={coleta.id} fotos={coleta.fotos} />
        </div>
      </td>
      <td className={CELULA} data-rotulo="Quantidade">{coleta.quantidade}</td>
      <td className={CELULA} data-rotulo="Porte">
        <span className={`${ETIQUETA} ${corDoPorte}`}>{coleta.porte}</span>
      </td>
      <td className={CELULA} data-rotulo="Agendamento">{coleta.agendamento}</td>
    </>
  );
};

/**
 * Mural de coletas disponíveis.
 *
 * Toda coleta nova aparece aqui para TODAS as cooperativas ao mesmo tempo. A
 * primeira que aceitar fica com ela, e nesse instante a coleta some do mural
 * das outras — quem clicar atrasado recebe o aviso de que já foi aceita.
 *
 * Recusar esconde a coleta só desta cooperativa; as outras continuam vendo.
 *
 * @param {Array}    coletas    Coletas sem dono, já formatadas pelo painel.
 * @param {Function} onAceitar  Assume a coleta para esta cooperativa.
 * @param {Function} onRecusar  Tira a coleta deste mural, sem afetar as outras.
 */
export const MuralDeColetas = ({ coletas, onAceitar, onRecusar }) => (
  <section className={CARTAO_PAINEL}>
    <div className={CABECALHO_CARTAO}>
      <i className="fas fa-bullhorn text-base text-eco-600"></i>
      <h3 className={TITULO_CARTAO}>Coletas Disponíveis</h3>
      <span className={ETIQUETA_CARTAO}>
        {coletas.length > 0
          ? `${coletas.length} aguardando resposta`
          : "Nenhuma no momento"}
      </span>
    </div>

    <div className="overflow-x-auto">
      <table className={TABELA}>
        <Cabecalho />

        <tbody>
          {coletas.length === 0 && (
            <tr>
              <td className={CELULA_VAZIA} colSpan={COLUNAS.length}>
                Nenhuma coleta disponível agora. Assim que um morador solicitar,
                ela aparece aqui.
              </td>
            </tr>
          )}

          {coletas.map((coleta) => (
            <tr key={coleta.id} className="hover:bg-[#f9fafb]">
              <ColunasDaColeta coleta={coleta} />

              <td className={CELULA}>
                <div className="flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAceitar(coleta.id)}
                    className={BOTAO_NOVO}
                  >
                    Aceitar
                  </button>

                  <button
                    type="button"
                    onClick={() => onRecusar(coleta.id)}
                    className={`${BOTAO_CANCELAR} ml-0`}
                  >
                    Recusar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

/**
 * Coletas que esta cooperativa recusou.
 *
 * Fica recolhida por padrão. Existe porque recusa costuma ser clique errado:
 * aqui ela continua alcançável e pode voltar ao mural a qualquer momento.
 *
 * @param {Array}    coletas     Coletas recusadas e ainda sem dono.
 * @param {Function} onDevolver  Desfaz a recusa e devolve ao mural.
 */
export const ColetasRecusadas = ({ coletas, onDevolver }) => {
  const [aberta, setAberta] = useState(false);

  if (coletas.length === 0) return null;

  return (
    <section className={CARTAO_PAINEL}>
      <div className={CABECALHO_CARTAO}>
        <i className="fas fa-ban text-base text-[#9ca3af]"></i>
        <h3 className={TITULO_CARTAO}>Recusadas por você</h3>

        <button
          type="button"
          onClick={() => setAberta(!aberta)}
          className="ml-auto cursor-pointer rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-bold text-[#555] transition-colors hover:bg-[#f9fafb]"
        >
          {aberta ? "Ocultar" : `Mostrar (${coletas.length})`}
        </button>
      </div>

      {aberta && (
        <div className="overflow-x-auto">
          <table className={TABELA}>
            <Cabecalho />

            <tbody>
              {coletas.map((coleta) => (
                <tr key={coleta.id} className="hover:bg-[#f9fafb]">
                  <ColunasDaColeta coleta={coleta} />

                  <td className={CELULA}>
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => onDevolver(coleta.id)}
                        className={BOTAO_NOVO}
                      >
                        Devolver ao mural
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
