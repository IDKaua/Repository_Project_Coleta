import React, { useState, useEffect } from "react";
import pontosService from "../../services/pontosService";
import { lerUsuarioLogado } from "../../services/autenticacao";
import { requisitar, rotas } from "../../services/api";
import { formatarAgendamento } from "../../services/agendamento";
import LinhaDoTempo from "../../components/LinhaDoTempo/LinhaDoTempo";
import { CARTAO, TITULO_SECAO } from "./estilos";

<<<<<<< HEAD
const extrairDataAgendamento = (coleta) => {
  if (coleta.dataAgendamento) return coleta.dataAgendamento;
  const match = coleta.descricao?.match(
    /Agendamento:\s*(\d{4})-(\d{2})-(\d{2})/
  );
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return "Não informada";
};

=======
/**
 * Aparência de cada situação da coleta na tabela.
 *
 * O back-end manda uma das cinco etapas de constants/statusColeta.js; aqui ela
 * é traduzida para o rótulo, o ícone e as cores da etiqueta. Se um status
 * desconhecido aparecer, cai no PENDENTE.
 */
const APARENCIA_DO_STATUS = {
  /* ATENÇÃO — única diferença visual proposital nesta tela.
     O código antigo marcava o pendente com a classe "status-aguardando", que
     nunca foi escrita no CSS: a etiqueta saía sem cor nenhuma, como se fosse
     texto solto. Aqui ela recebe o cinza neutro que já existia no arquivo
     (era a classe .status-cancelado, definida e nunca usada) — distinto do
     âmbar do "Em Trânsito", para os dois estados não se confundirem. */
  PENDENTE: {
    rotulo: "Pendente",
    icone: "fas fa-clock",
    classes: "bg-[#f3f4f6] text-[#6b7280]",
  },
  "EM ANDAMENTO": {
    rotulo: "Em Trânsito",
    icone: "fas fa-truck",
    classes: "bg-[#fef3c7] text-[#92400e]",
  },
  COLETADO: {
    rotulo: "Coletada",
    icone: "fas fa-check-circle",
    classes: "bg-[#d1fae5] text-[#065f46]",
  },
  "EM TRIAGEM": {
    rotulo: "Em triagem",
    icone: "fas fa-filter",
    classes: "bg-[#e0f2fe] text-[#075985]",
  },
  DESTINADO: {
    rotulo: "Destinada",
    icone: "fas fa-recycle",
    classes: "bg-eco-600 text-white",
  },
};

/* Cabeçalho e células compartilham o alinhamento por coluna: as duas do meio
   centralizadas e a de pontos e do botão à direita. */
const ALINHAMENTO_POR_COLUNA = ["text-left", "text-center", "text-center", "text-right", "text-right"];

const COLUNAS = [
  { titulo: "Data", icone: "fas fa-sort-down" },
  { titulo: "Itens" },
  { titulo: "Status", icone: "fas fa-sort" },
  { titulo: "Pontos" },
  // Botão que abre a linha do tempo da coleta
  { titulo: "" },
];

/** Botão que abre e fecha a linha do tempo de uma coleta. */
const BotaoEtapas = ({ aberta, aoClicar }) => (
  <button
    type="button"
    onClick={aoClicar}
    aria-expanded={aberta}
    className="cursor-pointer whitespace-nowrap rounded-lg border border-[#d1d5db] bg-white px-2.5 py-1
               text-xs font-semibold text-[#374151] transition-colors duration-200
               hover:border-eco-600 hover:text-eco-600"
  >
    {aberta ? "Ocultar etapas" : "Ver etapas"}
  </button>
);

/**
 * Painel "Histórico de Coletas": lista todas as coletas já solicitadas pelo
 * morador logado, da mais recente para a mais antiga.
 */
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
const HistoricoColetas = () => {
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  // A coleta com a linha do tempo aberta (uma por vez)
  const [aberta, setAberta] = useState(null);

  const alternarEtapas = (id) => setAberta((atual) => (atual === id ? null : id));

  const idDoUsuario = lerUsuarioLogado()?.id;

  useEffect(() => {
    if (!idDoUsuario) {
      setCarregando(false);
      return;
    }

    const buscarHistorico = async () => {
<<<<<<< HEAD
      if (!usuarioLogado) {
        setCarregando(false);
        return;
      }
      try {
        const response = await fetch("http://localhost:8080/api/coletas/all");
        if (response.ok) {
          const dados = await response.json();
          const coletasUsuario = dados.filter(
            (c) => c.morador?.id === usuarioLogado.id
          );

          const formatado = coletasUsuario.map((c) => {
            let statusLabel = "Pendente";
            let statusCor = "status-aguardando";
            let icone = "fas fa-clock";
=======
      try {
        const [coletas, { lancamentos }] = await Promise.all([
          requisitar(rotas.minhasColetas()),
          pontosService.buscar(),
        ]);
        if (!Array.isArray(coletas)) return;
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

        // Quanto cada coleta rendeu, já com o bônus da primeira, pelo extrato
        const pontosDaColeta = new Map(
          (lancamentos ?? []).map((lancamento) => [lancamento.coletaId, lancamento.pontos])
        );

<<<<<<< HEAD
            const pts =
              c.status === "COLETADO" ? pontosService.calcularPontos(c) : 0;

            return {
              id: c.id,
              data: extrairDataAgendamento(c),
              itens: c.tipoResiduo || "Resíduos",
              status: statusLabel,
              cor: statusCor,
              icone: icone,
              pontos: pts > 0 ? `+${pts} PTS` : "0 PTS",
=======
        /* A API devolve as coletas de todo mundo — não existe rota por
           morador —, então a filtragem acontece aqui. */
        const minhasColetas = coletas
          .filter((coleta) => coleta.morador?.id === idDoUsuario)
          .map((coleta) => {
            const aparencia =
              APARENCIA_DO_STATUS[coleta.status] ?? APARENCIA_DO_STATUS.PENDENTE;

            const pontos = pontosDaColeta.get(coleta.id) ?? 0;

            return {
              id: coleta.id,
              data: formatarAgendamento(coleta) ?? "N/A",
              itens: coleta.tipoResiduo || "Resíduos",
              aparencia,
              pontos: `${pontos > 0 ? "+" : ""}${pontos} PTS`,
              // A coleta inteira, para a linha do tempo (etapas e destino)
              coleta,
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
            };
          })
          .reverse();

<<<<<<< HEAD
          setHistorico(formatado.reverse());
        }
      } catch (error) {
        console.error("Erro ao buscar histórico:", error);
=======
        setHistorico(minhasColetas);
      } catch (erro) {
        console.error("Erro ao buscar o histórico de coletas:", erro);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      } finally {
        setCarregando(false);
      }
    };

    buscarHistorico();
  }, [idDoUsuario]);

  /** Linha única ocupando a tabela toda, para "carregando" e "lista vazia". */
  const linhaDeAviso = (texto) => (
    <tr>
      <td colSpan={COLUNAS.length} className="p-5 text-center">
        {texto}
      </td>
    </tr>
  );

  return (
    <div className={CARTAO}>
      <h3 className={TITULO_SECAO}>Histórico de Coletas</h3>

      {/* ---------- Celular: um bloco por coleta ----------
          Na tabela de quatro colunas, Status e Pontos ficavam fora da tela. */}
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0 sm:hidden">
        {carregando ? (
          <li className="p-5 text-center">Carregando histórico...</li>
        ) : historico.length === 0 ? (
          <li className="p-5 text-center">Nenhuma coleta encontrada.</li>
        ) : (
          historico.map((linha) => (
            <li key={linha.id} className="rounded-xl border border-[#f0f0f0] p-3.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#374151]">{linha.itens}</span>
                <span className="whitespace-nowrap font-bold text-eco-600">{linha.pontos}</span>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#6b7280]">
                <span>{linha.data}</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-1 font-bold ${linha.aparencia.classes}`}
                >
                  <i className={linha.aparencia.icone}></i> {linha.aparencia.rotulo}
                </span>
              </div>

              <div className="mt-2.5 flex justify-end">
                <BotaoEtapas aberta={aberta === linha.id} aoClicar={() => alternarEtapas(linha.id)} />
              </div>

              {aberta === linha.id && (
                <div className="mt-3 border-t border-[#f0f0f0] pt-3">
                  <LinhaDoTempo coleta={linha.coleta} />
                </div>
              )}
            </li>
          ))
        )}
      </ul>

      {/* ---------- A partir de 640px: tabela ----------
          A rolagem horizontal evita que a tabela quebre o layout em telas estreitas */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
<<<<<<< HEAD
              <th>
                Data <i className="fas fa-sort-down"></i>
              </th>
              <th>Itens</th>
              <th>
                Status <i className="fas fa-sort"></i>
              </th>
              <th>Pontos</th>
=======
              {COLUNAS.map((coluna, indice) => (
                <th
                  key={coluna.titulo}
                  className={`border-b-2 border-[#e5e7eb] px-3.5 py-2.5 text-xs font-bold text-[#4b5563] ${ALINHAMENTO_POR_COLUNA[indice]}`}
                >
                  {coluna.titulo} {coluna.icone && <i className={coluna.icone}></i>}
                </th>
              ))}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
            </tr>
          </thead>

          <tbody>
<<<<<<< HEAD
            {carregando ? (
              <tr>
                <td
                  colSpan="4"
                  style={{ textAlign: "center", padding: "20px" }}
                >
                  Carregando histórico...
                </td>
              </tr>
            ) : historico.length > 0 ? (
              historico.map((row) => (
                <tr key={row.id}>
                  <td>{row.data}</td>
                  <td>| {row.itens}</td>
                  <td>
                    <span className={`status-badge ${row.cor}`}>
                      <i className={row.icone}></i> {row.status}
                    </span>
                  </td>
                  <td className="pontos-col">{row.pontos}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  style={{ textAlign: "center", padding: "20px" }}
                >
                  Nenhuma coleta encontrada.
                </td>
              </tr>
            )}
=======
            {carregando
              ? linhaDeAviso("Carregando histórico...")
              : historico.length === 0
              ? linhaDeAviso("Nenhuma coleta encontrada.")
              : historico.map((linha) => (
                  <React.Fragment key={linha.id}>
                  <tr className="hover:bg-[#f9fafb]">
                    <td className="border-b border-[#f3f4f6] px-3.5 py-[11px] text-left text-[#374151]">
                      {linha.data}
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3.5 py-[11px] text-center text-[#374151]">
                      {linha.itens}
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3.5 py-[11px] text-center">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-1 text-xs font-bold ${linha.aparencia.classes}`}
                      >
                        <i className={linha.aparencia.icone}></i> {linha.aparencia.rotulo}
                      </span>
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3.5 py-[11px] text-right font-bold text-eco-600">
                      {linha.pontos}
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3.5 py-[11px] text-right">
                      <BotaoEtapas aberta={aberta === linha.id} aoClicar={() => alternarEtapas(linha.id)} />
                    </td>
                  </tr>

                  {/* A linha do tempo abre logo abaixo da coleta */}
                  {aberta === linha.id && (
                    <tr>
                      <td colSpan={COLUNAS.length} className="border-b border-[#f3f4f6] bg-[#fafafa] px-6 py-4">
                        <LinhaDoTempo coleta={linha.coleta} />
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                ))}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoricoColetas;