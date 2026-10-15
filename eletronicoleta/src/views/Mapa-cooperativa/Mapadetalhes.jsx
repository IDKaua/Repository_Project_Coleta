import React from "react";
import { CARTAO_MAPA, TITULO_BLOCO } from "./estilos";

/** Uma linha da ficha: rótulo à esquerda, valor à direita. */
const LinhaDaFicha = ({ rotulo, valor, classesDoValor = "text-[#374151]" }) => (
  <li className="flex items-center justify-between gap-2 text-[0.8rem]">
    <span className="shrink-0 text-[#6b7280]">{rotulo}</span>
    <strong className={`break-words text-right font-bold ${classesDoValor}`}>
      {valor}
    </strong>
  </li>
);

/** Acima deste percentual de ocupação, o contêiner é destacado em vermelho. */
const OCUPACAO_CRITICA = 80;

/** "15:42", ou "14/10 15:42" se não for de hoje. */
const formatarHorario = (instante) => {
  if (!instante) return "—";
  const momento = new Date(instante);
  const hora = momento.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const ehHoje = momento.toDateString() === new Date().toDateString();
  return ehHoje
    ? hora
    : `${momento.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} ${hora}`;
};

/**
 * Painel lateral com a ficha do item selecionado no mapa.
 *
 * Mostra dados diferentes conforme o tipo: um caminhão em rota traz o coletor,
 * a placa e a hora da última posição; um ponto de entrega traz capacidade,
 * ocupação e a cooperativa responsável.
 *
 * @param {object|null} selected Item escolhido no mapa, ou null.
 */
const MapaDetalhes = ({ selected }) => (
  <div
    className={`${CARTAO_MAPA} flex w-full min-w-[200px] flex-col gap-2.5 md:w-[220px]`}
  >
    <h3 className={TITULO_BLOCO}>Informações do ativo</h3>

    {selected ? (
      <>
        <span className="inline-block w-fit rounded-[20px] bg-[#d1fae5] px-2.5 py-[3px] text-[0.7rem] font-bold uppercase tracking-[1px] text-[#2d6a2d]">
          {selected.tipo === "coleta" ? "Caminhão" : "Ponto de entrega"}
        </span>

        <p className="text-[0.88rem] font-bold leading-[1.3] text-carvao-900">
          {selected.label}
        </p>

        <p className="mb-2.5 text-[0.85rem] text-[#666]">
          📍{" "}
          {selected.tipo === "coleta"
            ? `Destino: ${selected.destino}`
            : `Local: ${selected.endereco}`}
        </p>

        <div className="h-px bg-[#e5e7eb]" />

        {selected.tipo === "coleta" ? (
          <ul className="flex list-none flex-col gap-2">
            <LinhaDaFicha rotulo="Coletor" valor={selected.motorista} />
            <LinhaDaFicha rotulo="Veículo" valor={selected.veiculo} />
            <LinhaDaFicha
              rotulo="Status"
              valor="Em rota"
              classesDoValor="text-[#2d6a2d]"
            />
            <LinhaDaFicha rotulo="Última posição" valor={formatarHorario(selected.posicaoEm)} />
          </ul>
        ) : (
          <ul className="flex list-none flex-col gap-2">
            <LinhaDaFicha rotulo="Capacidade" valor={selected.capacidade} />
            <LinhaDaFicha
              rotulo="Ocupação"
              valor={selected.ocupacao}
              /* Contêiner acima de 80% cheio aparece em vermelho, para a
                 cooperativa priorizar a coleta dele. */
              classesDoValor={
                parseInt(selected.ocupacao, 10) > OCUPACAO_CRITICA
                  ? "text-red-600"
                  : "text-[#374151]"
              }
            />
            <LinhaDaFicha rotulo="Atualizado" valor={formatarHorario(selected.atualizadoEm)} />
            <LinhaDaFicha rotulo="Cooperativa" valor={selected.cooperativa} />
          </ul>
        )}
      </>
    ) : (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-5 text-center text-[#9ca3af]">
        <p className="text-[0.82rem] leading-[1.4]">
          Toque em um ícone no mapa para ver o status detalhado e o endereço.
        </p>
      </div>
    )}
  </div>
);

export default MapaDetalhes;
