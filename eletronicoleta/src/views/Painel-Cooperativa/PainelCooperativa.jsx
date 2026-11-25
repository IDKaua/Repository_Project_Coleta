import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";

import MenuLateral from "../../components/MenuLateral/MenuLateral";
import MapaOperacional from "../Mapa-cooperativa/MapaCooperativa";
import FilaColetas from "./Filacoleta";
import { ColetasRecusadas, MuralDeColetas } from "./MuralColetas";
import { ListaColetores } from "./ListasTabelas";
import { ListaPontosDeEntrega } from "./PontosDeEntrega";
import { requisitar, rotas, WS_URL } from "../../services/api";
import { lerUsuarioLogado } from "../../services/autenticacao";
import { formatarAgendamento } from "../../services/agendamento";
import { DESTINOS, STATUS } from "../../constants/statusColeta";

/** Seções do painel, exibidas no menu lateral. */
const ITENS_DO_MENU = [
  { chave: "coletas", rotulo: "Coletas", icone: "fas fa-recycle" },
  { chave: "mapa", rotulo: "Mapa Operacional", icone: "fas fa-map-marked-alt" },
];

/** De quanto em quanto tempo a fila de coletas é recarregada. */
const INTERVALO_DE_ATUALIZACAO_MS = 10_000;

/** Coletas concluídas somem da fila após 3 dias (continuam no histórico). */
const PRAZO_OCULTAR_CONCLUIDA_MS = 3 * 24 * 60 * 60 * 1000;

/** Traduz a etapa que o back-end manda para o rótulo exibido na fila. */
const ROTULO_DO_STATUS = {
  [STATUS.PENDENTE]: "Pendente",
  [STATUS.EM_ANDAMENTO]: "Em andamento",
  [STATUS.COLETADO]: "Coleta Concluída",
  [STATUS.EM_TRIAGEM]: "Coleta Concluída",
  [STATUS.DESTINADO]: "Coleta Concluída",
};

const deveExibirNaFila = (coleta) => {
  const concluida =
    coleta.codigoStatus === STATUS.COLETADO ||
    coleta.codigoStatus === STATUS.EM_TRIAGEM ||
    coleta.codigoStatus === STATUS.DESTINADO;

  if (!concluida || !coleta.coletadaEm) return true;
  return Date.now() - new Date(coleta.coletadaEm).getTime() < PRAZO_OCULTAR_CONCLUIDA_MS;
};

/**
 * Converte uma coleta vinda da API no formato que a tabela espera.
 *
 * Quantidade e porte não têm campo próprio no back-end: eles são extraídos do
 * texto da descrição, montado pela tela de solicitação. É frágil por natureza
 * — se o texto mudar de formato, os dois campos voltam ao padrão.
 *
 * @param {object} coleta Coleta como veio da API.
 */
const formatarColeta = (coleta) => ({
  id: coleta.id,
  tipoEquipamento: coleta.tipoResiduo,
  quantidade: coleta.quantidade ?? coleta.descricao?.match(/Coleta de (\d+) item/)?.[1] ?? 1,
  // Até o próximo espaço ou ponto. \w não serve: não reconhece acento e
  // cortava "Médio" em "M".
  porte: coleta.descricao?.match(/porte ([^\s.]+)/)?.[1] || "Pequeno",
  agendamento: formatarAgendamento(coleta) ?? "Não informado",
  status: ROTULO_DO_STATUS[coleta.status] ?? coleta.status,
  // A etapa como o back-end manda: é ela que decide a ação da fila
  codigoStatus: coleta.status,
  coletadaEm: coleta.etapas?.coletadaEm ?? null,
  destino: coleta.destino,
  coletorAtribuido: coleta.coletor?.nome ?? null,
  // Ids das fotos do material, para as miniaturas
  fotos: coleta.fotos ?? [],
});

/**
 * Painel da cooperativa.
 *
 * Reúne a fila de coletas a receber, a equipe de coletores e os contêineres
 * cadastrados. A fila se atualiza sozinha a cada 10 segundos, para acompanhar
 * o que os coletores vão concluindo em campo.
 */
const PainelCooperativa = () => {
  const navigate = useNavigate();
  const [secaoAtiva, setSecaoAtiva] = useState("coletas");

  const refDaFila = useRef(null);
  const refDosColetores = useRef(null);

  const [coletas, setColetas] = useState([]);
  const [disponiveis, setDisponiveis] = useState([]);
  const [recusadas, setRecusadas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [coletaParaAtribuir, setColetaParaAtribuir] = useState(null);

  const idDaCooperativa = lerUsuarioLogado()?.id;

  /**
   * Busca as três listas do painel.
   *
   * A fila deixou de ser "todas as coletas do sistema": agora cada cooperativa
   * vê só o que é dela, mais o mural de coletas que ninguém aceitou ainda.
   */
  const buscarColetas = async () => {
    if (!idDaCooperativa) {
      setCarregando(false);
      return;
    }

    try {
      const [minhas, abertas, jaRecusadas] = await Promise.all([
        requisitar(rotas.minhasColetas()),
        requisitar(rotas.coletasDisponiveis()),
        requisitar(rotas.coletasRecusadas()),
      ]);

      if (Array.isArray(minhas)) setColetas(minhas.map(formatarColeta).filter(deveExibirNaFila));
      if (Array.isArray(abertas)) setDisponiveis(abertas.map(formatarColeta));
      if (Array.isArray(jaRecusadas)) setRecusadas(jaRecusadas.map(formatarColeta));
    } catch (erro) {
      console.error("Erro ao buscar as coletas:", erro);
    } finally {
      setCarregando(false);
    }
  };

  /**
   * Assume a coleta para esta cooperativa.
   *
   * Duas cooperativas podem clicar ao mesmo tempo, e só uma leva. Quem chegar
   * atrasada recebe do back-end o motivo, em vez de achar que conseguiu.
   */
  const handleAceitarColeta = async (idColeta) => {
    try {
      await requisitar(rotas.aceitarColeta(idColeta), { metodo: "PUT" });
      toast.success("Coleta aceita! Agora é só atribuir um coletor.");
    } catch (erro) {
      toast.error(erro.message || "Não foi possível aceitar a coleta.");
    } finally {
      // Recarrega de qualquer jeito: se outra cooperativa pegou, some da tela
      buscarColetas();
    }
  };

  /** Tira a coleta do mural desta cooperativa. As outras continuam vendo. */
  const handleRecusarColeta = async (idColeta) => {
    try {
      await requisitar(rotas.recusarColeta(idColeta), { metodo: "PUT" });
    } catch (erro) {
      toast.error(erro.message || "Não foi possível recusar a coleta.");
    } finally {
      buscarColetas();
    }
  };

  /** Desfaz a recusa: a coleta volta para o mural desta cooperativa. */
  const handleDevolverAoMural = async (idColeta) => {
    try {
      await requisitar(rotas.recusarColeta(idColeta), { metodo: "DELETE" });
    } catch (erro) {
      toast.error(erro.message || "Não foi possível devolver a coleta.");
    } finally {
      buscarColetas();
    }
  };

  /* Recarrega a fila periodicamente: a cooperativa costuma deixar esta tela
     aberta enquanto os coletores trabalham. */
  useEffect(() => {
    buscarColetas();

    /* É este intervalo que faz a coleta sumir do mural quando outra
       cooperativa aceita: em até 10 segundos a lista é refeita pelo servidor. */
    const intervalo = setInterval(buscarColetas, INTERVALO_DE_ATUALIZACAO_MS);
    return () => clearInterval(intervalo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idDaCooperativa]);

  /* Atualização instantânea (<1s) via WebSocket quando um coletor conclui a coleta. */
  useEffect(() => {
    if (!idDaCooperativa) return;

    const socket = new SockJS(WS_URL);
    const stompClient = Stomp.over(socket);
    stompClient.debug = () => {};
    stompClient.reconnect_delay = 5000;

    stompClient.connect({}, () => {
      stompClient.subscribe(`/topic/cooperativa/${idDaCooperativa}`, () => {
        buscarColetas();
      });
    });

    return () => {
      if (stompClient.connected) stompClient.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idDaCooperativa]);

  /**
   * Designa um coletor para a coleta escolhida e rola de volta até a fila,
   * para a cooperativa ver a linha já atualizada.
   *
   * @param {number} idColeta Coleta em atribuição.
   * @param {object} coletor  Coletor escolhido na lista.
   */
  const handleAtribuirColetor = async (idColeta, coletor) => {
    if (!idColeta) {
      toast.error("Nenhuma coleta selecionada.");
      return;
    }

    if (coletor?.id) {
      try {
        await requisitar(rotas.atribuirColetor(idColeta, coletor.id), {
          metodo: "PUT",
        });

        toast.success(`Coletor ${coletor.nome} atribuído com sucesso!`);
        buscarColetas();
      } catch (erro) {
        console.error("Erro ao atribuir o coletor:", erro);
        toast.error("Erro ao atribuir coletor no servidor.");
      }
    }

    setColetaParaAtribuir(null);
    refDaFila.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /** Marca a coleta como concluída. */
  const handleFinalizarColeta = async (id) => {
    try {
      await requisitar(rotas.finalizarColeta(id), { metodo: "PUT" });
      toast.success(`Coleta #${id} finalizada com sucesso!`);
      buscarColetas();
    } catch (erro) {
      console.error("Erro ao finalizar a coleta:", erro);
      toast.error("Erro ao finalizar.");
    }
  };

  /** O material chegou na cooperativa: começa a separar. */
  const handleIniciarTriagem = async (id) => {
    try {
      await requisitar(rotas.iniciarTriagem(id), { metodo: "PUT" });
      toast.success(`Coleta #${id} em triagem.`);
      buscarColetas();
    } catch (erro) {
      toast.error(erro.message || "Não foi possível iniciar a triagem.");
    }
  };

  /**
   * Fim da triagem: pergunta o destino (obrigatório) e o peso (opcional).
   * O morador vê os dois no fim da linha do tempo da coleta.
   */
  const handleConcluirTriagem = async (id) => {
    /* As opções vêm de constants/statusColeta.js, texto fixo do próprio
       código: podem ir direto no HTML do formulário. */
    const opcoes = DESTINOS.map((d) => `<option value="${d.valor}">${d.rotulo}</option>`).join("");

    const { value: dados } = await Swal.fire({
      title: `Concluir triagem da coleta #${id}`,
      html: `
        <label for="destino-triagem" style="display:block;text-align:left;font-size:14px;font-weight:600;margin:8px 0 4px">
          Destino do material
        </label>
        <select id="destino-triagem" class="swal2-select" style="display:block;width:100%;margin:0">${opcoes}</select>
        <label for="peso-triagem" style="display:block;text-align:left;font-size:14px;font-weight:600;margin:16px 0 4px">
          Peso em kg (opcional)
        </label>
        <input id="peso-triagem" type="number" min="0.1" step="0.1" class="swal2-input" style="display:block;width:100%;margin:0" />`,
      showCancelButton: true,
      confirmButtonText: "Concluir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#438e44",
      focusConfirm: false,
      preConfirm: () => {
        const peso = document.getElementById("peso-triagem").value;
        return {
          destino: document.getElementById("destino-triagem").value,
          pesoKg: peso ? Number(peso) : null,
        };
      },
    });
    if (!dados) return;

    try {
      await requisitar(rotas.concluirTriagem(id), { metodo: "PUT", corpo: dados });
      toast.success(`Coleta #${id} destinada.`);
      buscarColetas();
    } catch (erro) {
      toast.error(erro.message || "Não foi possível concluir a triagem.");
    }
  };

  /** Exclui a coleta e a remove da tabela sem esperar a próxima atualização. */
  const handleExcluirColeta = async (id) => {
    try {
      const mensagem = await requisitar(rotas.excluirColeta(id), {
        metodo: "DELETE",
      });

      toast.success(mensagem);
      setColetas((anteriores) => anteriores.filter((c) => c.id !== id));
    } catch (erro) {
      console.error("Erro ao excluir a coleta:", erro);
      toast.error(erro.message || "Erro ao conectar ao servidor");
    }
  };

  /** Inicia a atribuição e rola até a lista de coletores. */
  const iniciarAtribuicao = (idColeta) => {
    setColetaParaAtribuir(idColeta);

    /* O pequeno atraso dá tempo de a lista entrar em modo de atribuição antes
       da rolagem, senão o destino muda de altura no meio do caminho. */
    setTimeout(() => {
      refDosColetores.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  return (
    <div className="flex min-h-screen bg-[#dcf2e3] pt-cabecalho text-carvao-900 font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]">
      <MenuLateral
        itens={ITENS_DO_MENU}
        ativo={secaoAtiva}
        aoSelecionar={(item) => setSecaoAtiva(item.chave)}
        colapsavel
      />

      {/* min-w-0 deixa a coluna encolher abaixo da largura das tabelas; sem
          ele, no celular, ela empurrava a página para o lado */}
      <main className="min-w-0 flex-1 overflow-y-auto px-3 pb-[50px] pt-6 sm:px-6 md:px-9 md:pt-8">
        {secaoAtiva === "coletas" ? (
          <>
            <div className="mb-2.5 flex items-center gap-2 text-[13px] text-[#6b7280]">
              <span
                onClick={() => navigate("/home")}
                className="cursor-pointer font-semibold text-eco-600 transition-opacity duration-200 hover:opacity-75"
              >
                Início
              </span>
              <i className="fas fa-chevron-right text-[10px] text-[#d1d5db]"></i>
              <span className="text-[#374151]">Painel da Cooperativa</span>
            </div>

            <h1 className="m-0 mb-3 text-[1.35rem] font-extrabold uppercase leading-tight tracking-[1px] text-carvao-800 md:mb-1 md:text-[1.75rem] md:tracking-[2px]">
              Painel da Cooperativa
            </h1>

            {/* A coluna tem largura máxima para as tabelas não esticarem demais
                em monitores largos, o que prejudicaria a leitura das linhas. */}
            <div className="flex w-full justify-center gap-[22px]">
              <div className="flex w-full max-w-[1000px] flex-col">
                {carregando ? (
                  <p>Carregando coletas...</p>
                ) : (
                  <>
                    {/* O mural vem primeiro: é o que exige decisão agora. */}
                    <MuralDeColetas
                      coletas={disponiveis}
                      onAceitar={handleAceitarColeta}
                      onRecusar={handleRecusarColeta}
                    />

                    <ColetasRecusadas
                      coletas={recusadas}
                      onDevolver={handleDevolverAoMural}
                    />

                    <FilaColetas
                      ref={refDaFila}
                      coletas={coletas}
                      onFinalizar={handleFinalizarColeta}
                      onIniciarTriagem={handleIniciarTriagem}
                      onConcluirTriagem={handleConcluirTriagem}
                      onExcluir={handleExcluirColeta}
                      onSelectColeta={iniciarAtribuicao}
                    />
                  </>
                )}

                <ListaColetores
                  ref={refDosColetores}
                  estaAtribuindo={Boolean(coletaParaAtribuir)}
                  onSelect={(coletor) =>
                    handleAtribuirColetor(coletaParaAtribuir, coletor)
                  }
                  onCancelar={() => setColetaParaAtribuir(null)}
                />

                <ListaPontosDeEntrega />
              </div>
            </div>
          </>
        ) : (
          <MapaOperacional embedded={true} />
        )}
      </main>
    </div>
  );
};

export default PainelCooperativa;
