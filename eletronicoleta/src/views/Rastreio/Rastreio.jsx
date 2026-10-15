import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import MapaRastreio from "./MapaRastreio";
import { requisitar, rotas } from "../../services/api";
import { EVENTOS, lerUsuarioLogado, notificar } from "../../services/autenticacao";
import { ehAtiva } from "../../constants/statusColeta";
import {
  AVISO_CHEGOU,
  BOTAO_CONFIRMAR,
  CARTAO,
  SUBTITULO,
  TEMPO,
  TEMPO_SUB,
} from "./estilos";

/** Por quanto tempo o atalho de rastreio fica escondido após a conclusão. */
const TEMPO_OCULTANDO_RASTREIO_MS = 2 * 60 * 1000;

/** Etapas mostradas enquanto a coleta aguarda um coletor. */
const ETAPAS = [
  { rotulo: "Solicitação criada", situacao: "concluida" },
  { rotulo: "Triagem e escala", situacao: "atual" },
  { rotulo: "Coletor a caminho", situacao: "pendente" },
];

/** Cor do texto de cada etapa, conforme já aconteceu, está acontecendo ou não. */
const COR_DA_ETAPA = {
  concluida: "text-[#111827]",
  atual: "text-[#d97706]",
  pendente: "text-[#374151]",
};

/**
 * Tela de acompanhamento da coleta para o morador.
 *
 * Tem dois modos, conforme o estágio: enquanto a cooperativa não designa um
 * coletor, mostra as etapas da solicitação; depois, mostra quem vem buscar,
 * o tempo restante e o caminhão andando no mapa em tempo real.
 */
const Rastreio = () => {
  const navigate = useNavigate();

  const [coletaAtiva, setColetaAtiva] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const [duracaoRestante, setDuracaoRestante] = useState(null);
  const [distanciaRestante, setDistanciaRestante] = useState(null);
  const [chegou, setChegou] = useState(false);

  const idDoUsuario = lerUsuarioLogado()?.id;

  /** Procura a coleta em aberto deste morador. */
  useEffect(() => {
    if (!idDoUsuario) {
      setCarregando(false);
      return;
    }

    const buscarColeta = async () => {
      try {
        const coletas = await requisitar(rotas.minhasColetas());
        if (!Array.isArray(coletas)) return;

        /* A API não filtra por morador, então a filtragem acontece aqui.
           `reverse()[0]` pega a mais recente das que ainda estão em aberto. */
        const minhaColeta = coletas
          .filter(
            (coleta) =>
              coleta.morador?.id === idDoUsuario && ehAtiva(coleta.status)
          )
          .reverse()[0];

        if (minhaColeta) setColetaAtiva(minhaColeta);
      } catch (erro) {
        console.error("Erro ao buscar a coleta em andamento:", erro);
      } finally {
        setCarregando(false);
      }
    };

    buscarColeta();
  }, [idDoUsuario]);

  /** O mapa atualiza o restante conforme o caminhão se move. */
  const handleProgress = (segundos, metros) => {
    setDuracaoRestante(segundos);
    setDistanciaRestante(metros);
  };

  /** O mapa avisa que o caminhão chegou ao endereço. */
  const handleChegou = () => {
    setChegou(true);
    setDuracaoRestante(0);
    setDistanciaRestante(0);
  };

  /** Fecha a coleta e leva o morador de volta para a conta dele. */
  const handleConcluir = async () => {
    if (!coletaAtiva) return;

    try {
      await requisitar(rotas.finalizarColeta(coletaAtiva.id), { metodo: "PUT" });

      toast.success("✨ Coleta finalizada com sucesso!");

      /* Esconde o atalho de rastreio por alguns minutos, para o morador não
         voltar a uma tela de acompanhamento que já terminou. */
      try {
        localStorage.setItem(
          "rastreioOcultoUntil",
          String(Date.now() + TEMPO_OCULTANDO_RASTREIO_MS)
        );
      } catch (erro) {
        console.error("Erro ao salvar a marcação de rastreio:", erro);
      }

      setTimeout(() => notificar(EVENTOS.COLETA_CONCLUIDA), 100);
      setTimeout(() => navigate("/minha-conta"), 2000);
    } catch (erro) {
      console.error("Erro ao finalizar a coleta:", erro);
      toast.error("Erro ao finalizar coleta.");
    }
  };

  /* ---------- Estados de carregamento e de tela vazia ---------- */

  const moldura = (conteudo) => (
    <div className="box-border min-h-screen w-full bg-[linear-gradient(135deg,#d4e8d4_0%,#e8f0e8_100%)] px-3 pb-10 pt-cabecalho font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif] md:px-5 md:pb-[50px] md:pt-[100px]">
      {conteudo}
    </div>
  );

  if (carregando) {
    return moldura(
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-[15px] text-[#555]">
        <span className="block h-9 w-9 animate-girar rounded-full border-[3px] border-eco-300 border-t-eco-700" />
        <p>Carregando rastreio...</p>
      </div>
    );
  }

  if (!coletaAtiva) {
    /* Sem coleta em aberto não há o que rastrear: o morador é levado para a
       tela de solicitação depois de um instante, para conseguir ler o aviso. */
    setTimeout(() => navigate("/solicitar-coleta", { replace: true }), 500);

    return moldura(
      <main className="mx-auto max-w-[1300px] p-[50px] text-center">
        <h2>Redirecionando...</h2>
        <p>Você não possui uma coleta ativa.</p>
      </main>
    );
  }

  /* ---------- Tela de acompanhamento ---------- */

  const aguardandoColetor =
    coletaAtiva.status === "PENDENTE" || coletaAtiva.status === "Pendente";

  /* O destino só aparece no mapa se a coleta tiver coordenadas: as antigas,
     anteriores ao mapa na tela de solicitação, só têm o endereço em texto. */
  const coordenadasDoDestino =
    coletaAtiva.latitude && coletaAtiva.longitude
      ? [coletaAtiva.latitude, coletaAtiva.longitude]
      : null;

  const tempoEmMinutos =
    duracaoRestante != null ? Math.max(0, Math.round(duracaoRestante / 60)) : null;

  const distanciaFormatada =
    distanciaRestante == null
      ? null
      : distanciaRestante >= 1000
      ? `${(distanciaRestante / 1000).toFixed(1)} km`
      : `${Math.round(distanciaRestante)} m`;

  /** Uma linha do resumo: ícone, rótulo e valor. */
  const itemDoResumo = (icone, rotulo, valor, classesDoValor = "text-[#333]") => (
    <div className="mb-3.5 flex items-start gap-2.5 border-b border-[#f0f0f0] pb-3.5 last:mb-0 last:border-b-0 last:pb-0">
      <span className="shrink-0 pt-0.5 text-base">{icone}</span>
      <div>
        <p className="m-0 mb-0.5 text-[10px] font-bold uppercase tracking-[0.4px] text-[#aaa]">
          {rotulo}
        </p>
        <p className={`m-0 break-words text-[13px] font-semibold ${classesDoValor}`}>
          {valor}
        </p>
      </div>
    </div>
  );

  return moldura(
    <main className="mx-auto max-w-[1300px]">
      <h1 className="m-0 mb-4 text-center text-lg font-bold tracking-[1px] text-[#333] md:mb-6 md:text-[22px] md:tracking-[2px] lg:text-[28px]">
        RASTREAMENTO DA COLETA #{coletaAtiva.id}
      </h1>

      {/* No celular o mapa vem primeiro; a partir de 768px volta para a direita */}
      <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-[300px_1fr] md:gap-4 lg:grid-cols-[360px_1fr] lg:gap-5">
        <div className="flex min-w-0 flex-col gap-4">
          {aguardandoColetor ? (
            <>
              <div className={`${CARTAO} border border-[#fde68a] bg-[#fffbeb]`}>
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="inline-block h-3 w-3 shrink-0 animate-pulsar-amarelo rounded-full bg-[#d97706]" />
                  <span className="text-[13px] font-bold tracking-[0.4px] text-[#d97706]">
                    Aguardando Cooperativa
                  </span>
                </div>

                <h3 className="m-0 mb-2 text-[15px] font-bold text-[#333]">
                  Designação de Coletor
                </h3>
                <p className="m-0 text-[13px] leading-[1.5] text-[#666]">
                  Sua solicitação foi recebida. A cooperativa está selecionando o
                  coletor mais próximo.
                </p>
              </div>

              <div className={`${CARTAO} bg-white`}>
                <p className={SUBTITULO}>Etapas da solicitação</p>

                {/* A linha vertical que liga as etapas é desenhada por um
                    pseudo-elemento, atrás dos itens. */}
                <div className="relative mt-2.5 flex flex-col gap-5 pl-2.5 before:absolute before:bottom-2.5 before:left-[21px] before:top-2.5 before:z-[1] before:w-0.5 before:bg-[#e5e7eb] before:content-['']">
                  {ETAPAS.map((etapa) => (
                    <div
                      key={etapa.rotulo}
                      className="relative z-[2] flex items-start gap-[15px]"
                    >
                      <strong className={`text-sm ${COR_DA_ETAPA[etapa.situacao]}`}>
                        {etapa.rotulo}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className={`${CARTAO} relative bg-white`}>
                <div className="absolute right-4 top-3.5 rounded-[10px] bg-[#fff8e1] px-2.5 py-1 text-xs font-bold text-[#ffa000] shadow-[0_2px_5px_rgba(0,0,0,0.06)]">
                  ⭐ 4.8
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[#f3f4f6] text-xl text-[#9ca3af]">
                    <i className="fas fa-user" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="m-0 mb-1 overflow-hidden text-ellipsis whitespace-nowrap text-base font-bold text-[#222]">
                      {coletaAtiva.coletor?.nome || "Coletor ainda não definido"}
                    </p>
                    <p className="m-0 text-[13px] text-[#888]">
                      {coletaAtiva.coletor?.placaVeiculo
                        ? `Van · ${coletaAtiva.coletor.placaVeiculo}`
                        : "Veículo não informado"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cartão de tempo restante.
                  ATENÇÃO: no código anterior este bloco aparecia duas vezes —
                  uma dentro do cabeçalho com o ícone de relógio e outra logo
                  abaixo —, então a tela mostrava "Calculando rota…" repetido.
                  Era duplicação acidental; ficou só uma. */}
              <div className={`${CARTAO} border border-eco-300 bg-[#f0faf4] text-center`}>
                {chegou ? (
                  <>
                    <p className={AVISO_CHEGOU}>Seu coletor chegou! 🎉</p>
                    <p className={TEMPO_SUB}>Entregue os resíduos ao coletor</p>
                    <button
                      type="button"
                      onClick={handleConcluir}
                      className={BOTAO_CONFIRMAR}
                    >
                      CONFIRMAR COLETA
                    </button>
                  </>
                ) : duracaoRestante === null ? (
                  /* Sem posição do coletor ainda. Antes aparecia "Calculando
                     rota…" junto de um tempo estimado que vinha de um ponto
                     fixo no código — o morador achava que já estava a caminho.
                     Agora a tela diz exatamente o que está acontecendo. */
                  <>
                    <p className={TEMPO}>—</p>
                    <p className={TEMPO_SUB}>
                      Aguardando o coletor iniciar a rota
                    </p>
                  </>
                ) : (
                  <>
                    <p className={TEMPO}>{tempoEmMinutos} min</p>
                    {distanciaFormatada && (
                      <p className="m-0 mb-1 text-[13px] font-bold text-info">
                        {distanciaFormatada} restantes
                      </p>
                    )}
                    <p className={TEMPO_SUB}>O coletor está a caminho</p>
                  </>
                )}
              </div>
            </>
          )}

          <div className={`${CARTAO} bg-white`}>
            <p className={SUBTITULO}>Resumo da coleta</p>

            {itemDoResumo(
              "♻️",
              "Tipo de Resíduo",
              coletaAtiva.tipoResiduo || "Eletrônicos"
            )}

            {itemDoResumo(
              "📍",
              "Endereço",
              coletaAtiva.endereco || "Endereço cadastrado"
            )}

            {itemDoResumo(
              "📦",
              "Status",
              chegou
                ? "Coletado ✅"
                : aguardandoColetor
                ? "Aguardando Coletor ⏳"
                : "Em rota 🚛",
              chegou
                ? "text-eco-700"
                : aguardandoColetor
                ? "text-[#d97706]"
                : "text-info"
            )}
          </div>
        </div>

        <div className="order-first h-80 min-h-[280px] overflow-hidden rounded-[14px] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.12)] md:order-none md:h-[480px] md:rounded-2xl lg:h-[560px] [&_.leaflet-container]:h-full [&_.leaflet-container]:w-full">
          <MapaRastreio
            coletaId={coletaAtiva.id}
            status={coletaAtiva.status}
            coletaCoords={coordenadasDoDestino}
            onProgress={handleProgress}
            onChegou={handleChegou}
          />
        </div>
      </div>
    </main>
  );
};

export default Rastreio;
