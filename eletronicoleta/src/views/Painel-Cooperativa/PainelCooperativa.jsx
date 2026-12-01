import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";

import MenuLateral from "../../components/MenuLateral/MenuLateral";
import MapaOperacional from "../Mapa-cooperativa/MapaCooperativa";
import FilaColetas from "./Filacoleta";
import { ColetasRecusadas, MuralDeColetas } from "./MuralColetas";
import { ListaColetores } from "./ListasTabelas";
import { ListaPontosDeEntrega } from "./PontosDeEntrega";
import ModalAtribuirColetor from "./ModalAtribuirColetor";
import { requisitar, rotas, WS_URL } from "../../services/api";
import { lerUsuarioLogado } from "../../services/autenticacao";
import { formatarAgendamento } from "../../services/agendamento";
import { STATUS } from "../../constants/statusColeta";

const ITENS_DO_MENU = [
  { chave: "coletas", rotulo: "Coletas", icone: "fas fa-recycle" },
  { chave: "coletores", rotulo: "Coletores", icone: "fas fa-users" },
  { chave: "pontos", rotulo: "Pontos de Entrega", icone: "fas fa-box" },
  { chave: "mapa", rotulo: "Mapa Operacional", icone: "fas fa-map-marked-alt" },
];

const TITULO_DA_SECAO = {
  coletas: "Coletas",
  coletores: "Coletores",
  pontos: "Pontos de Entrega",
};

const INTERVALO_DE_ATUALIZACAO_MS = 10_000;
const PRAZO_OCULTAR_CONCLUIDA_MS = 3 * 24 * 60 * 60 * 1000;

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

const formatarColeta = (coleta) => ({
  id: coleta.id,
  tipoEquipamento: coleta.tipoResiduo,
  quantidade: coleta.quantidade ?? coleta.descricao?.match(/Coleta de (\d+) item/)?.[1] ?? 1,
  porte: coleta.descricao?.match(/porte ([^\s.]+)/)?.[1] || "Pequeno",
  agendamento: formatarAgendamento(coleta) ?? "Não informado",
  status: ROTULO_DO_STATUS[coleta.status] ?? coleta.status,
  codigoStatus: coleta.status,
  coletadaEm: coleta.etapas?.coletadaEm ?? null,
  destino: coleta.destino,
  coletorId: coleta.coletor?.id ?? null,
  coletorAtribuido: coleta.coletor?.nome ?? null,
  placaColetor: coleta.coletor?.placaVeiculo ?? null,
  fotos: coleta.fotos ?? [],
});

const PainelCooperativa = () => {
  const navigate = useNavigate();
  const usuarioLogado = lerUsuarioLogado();
  const idDaCooperativa = usuarioLogado?.id;

  const [secaoAtiva, setSecaoAtiva] = useState("coletas");
  const [coletas, setColetas] = useState([]);
  const [disponiveis, setDisponiveis] = useState([]);
  const [recusadas, setRecusadas] = useState([]);
  const [coletores, setColetores] = useState([]);

  const [carregandoColetas, setCarregandoColetas] = useState(Boolean(idDaCooperativa));
  const [carregandoColetores, setCarregandoColetores] = useState(Boolean(idDaCooperativa));
  const [coletaParaAtribuir, setColetaParaAtribuir] = useState(null);
  const [atribuindo, setAtribuindo] = useState(false);

  const buscarColetas = useCallback(async () => {
    if (!idDaCooperativa) return;

    try {
      const [minhas, abertas, jaRecusadas] = await Promise.all([
        requisitar(rotas.minhasColetas()),
        requisitar(rotas.coletasDisponiveis()),
        requisitar(rotas.coletasRecusadas()),
      ]);

      if (Array.isArray(minhas)) {
        setColetas(minhas.map(formatarColeta).filter(deveExibirNaFila));
      }
      if (Array.isArray(abertas)) setDisponiveis(abertas.map(formatarColeta));
      if (Array.isArray(jaRecusadas)) setRecusadas(jaRecusadas.map(formatarColeta));
    } catch (erro) {
      console.error("Erro ao buscar as coletas:", erro);
    } finally {
      setCarregandoColetas(false);
    }
  }, [idDaCooperativa]);

  const buscarColetores = useCallback(async () => {
    if (!idDaCooperativa) return;

    try {
      const dados = await requisitar(rotas.coletoresDaCooperativa());
      if (Array.isArray(dados)) {
        setColetores(
          dados.map((coletor) => ({
            id: coletor.id,
            nome: coletor.nome,
            cpf: coletor.documento || "",
            email: coletor.email || "",
            placaVeiculo: coletor.placaVeiculo || "",
          }))
        );
      }
    } catch (erro) {
      console.error("Erro ao carregar os coletores:", erro);
    } finally {
      setCarregandoColetores(false);
    }
  }, [idDaCooperativa]);

  useEffect(() => {
    if (!idDaCooperativa) return;

    buscarColetas();
    buscarColetores();

    const intervalo = setInterval(buscarColetas, INTERVALO_DE_ATUALIZACAO_MS);
    return () => clearInterval(intervalo);
  }, [idDaCooperativa, buscarColetas, buscarColetores]);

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
  }, [idDaCooperativa, buscarColetas]);

  const coletasEmAndamentoPorColetor = coletas.reduce((mapa, item) => {
    if (item.codigoStatus === STATUS.EM_ANDAMENTO && item.coletorId) {
      mapa.set(item.coletorId, (mapa.get(item.coletorId) ?? 0) + 1);
    }
    return mapa;
  }, new Map());

  const coletoresComStatus = coletores.map((coletor) => {
    const qtdEmRota = coletasEmAndamentoPorColetor.get(coletor.id) ?? 0;
    return {
      ...coletor,
      qtdEmRota,
      status: qtdEmRota > 0 ? "Em Rota" : "Disponível",
    };
  });

  const handleAceitarColeta = async (idColeta) => {
    try {
      await requisitar(rotas.aceitarColeta(idColeta), { metodo: "PUT" });
      toast.success("Coleta aceita! Agora é só atribuir um coletor.");
    } catch (erro) {
      toast.error(erro.message || "Não foi possível aceitar a coleta.");
    } finally {
      buscarColetas();
    }
  };

  const handleRecusarColeta = async (idColeta) => {
    try {
      await requisitar(rotas.recusarColeta(idColeta), { metodo: "PUT" });
    } catch (erro) {
      toast.error(erro.message || "Não foi possível recusar a coleta.");
    } finally {
      buscarColetas();
    }
  };

  const handleDevolverAoMural = async (idColeta) => {
    try {
      await requisitar(rotas.recusarColeta(idColeta), { metodo: "DELETE" });
    } catch (erro) {
      toast.error(erro.message || "Não foi possível devolver a coleta.");
    } finally {
      buscarColetas();
    }
  };

  const abrirModalAtribuicao = (coleta) => {
    setColetaParaAtribuir(coleta);
    buscarColetores();
  };

  const handleConfirmarAtribuicao = async (coletor) => {
    if (!coletaParaAtribuir || !coletor?.id) return;

    setAtribuindo(true);
    try {
      const atualizada = await requisitar(
        rotas.atribuirColetor(coletaParaAtribuir.id, coletor.id),
        { metodo: "PUT" }
      );

      if (atualizada?.id) {
        const formatada = formatarColeta(atualizada);
        setColetas((anteriores) =>
          anteriores.map((item) => (item.id === formatada.id ? formatada : item))
        );
      }

      toast.success(`Coletor ${coletor.nome} atribuído à coleta #${coletaParaAtribuir.id}!`);
      setColetaParaAtribuir(null);
      await buscarColetas();
    } catch (erro) {
      console.error("Erro ao atribuir o coletor:", erro);
      toast.error(erro.message || "Erro ao atribuir coletor no servidor.");
    } finally {
      setAtribuindo(false);
    }
  };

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

  const renderizarConteudoPrincipal = () => {
    if (secaoAtiva === "mapa") {
      return <MapaOperacional embedded={true} />;
    }

    return (
      <>
        <div className="mb-2.5 flex items-center gap-2 text-[13px] text-[#6b7280]">
          <span
            onClick={() => navigate("/home")}
            className="cursor-pointer font-semibold text-eco-600 transition-opacity duration-200 hover:opacity-75"
          >
            Início
          </span>
          <i className="fas fa-chevron-right text-[10px] text-[#d1d5db]" aria-hidden="true"></i>
          <span className="text-[#374151]">Painel da Cooperativa</span>
          <i className="fas fa-chevron-right text-[10px] text-[#d1d5db]" aria-hidden="true"></i>
          <span className="font-semibold text-carvao-800">
            {TITULO_DA_SECAO[secaoAtiva]}
          </span>
        </div>

        <h1 className="m-0 mb-5 text-[1.35rem] font-extrabold uppercase leading-tight tracking-[1px] text-carvao-800 md:text-[1.75rem] md:tracking-[2px]">
          Painel da Cooperativa
        </h1>

        <div className="flex w-full justify-center">
          <div className="flex w-full max-w-[1040px] flex-col">
            {secaoAtiva === "coletas" &&
              (carregandoColetas ? (
                <p className="py-8 text-center text-sm text-[#6b7280]">
                  <i className="fas fa-spinner fa-spin mr-2 text-eco-600" aria-hidden="true"></i>
                  Carregando coletas...
                </p>
              ) : (
                <>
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
                    coletas={coletas}
                    onSelectColeta={abrirModalAtribuicao}
                    onExcluir={handleExcluirColeta}
                  />
                </>
              ))}

            {secaoAtiva === "coletores" && (
              <ListaColetores
                coletores={coletoresComStatus}
                carregando={carregandoColetores}
                onAtualizarColetores={buscarColetores}
              />
            )}

            {secaoAtiva === "pontos" && <ListaPontosDeEntrega />}
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-eco-200 pt-cabecalho text-carvao-900 font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif] md:flex-row">
      <MenuLateral
        itens={ITENS_DO_MENU}
        ativo={secaoAtiva}
        aoSelecionar={(item) => setSecaoAtiva(item.chave)}
      />

      <main className="min-w-0 flex-1 overflow-y-auto px-3 pb-[50px] pt-6 sm:px-6 md:px-9 md:pt-8">
        {renderizarConteudoPrincipal()}
      </main>

      {coletaParaAtribuir && (
        <ModalAtribuirColetor
          key={coletaParaAtribuir.id}
          coleta={coletaParaAtribuir}
          coletores={coletoresComStatus}
          carregandoColetores={carregandoColetores}
          atribuindo={atribuindo}
          onConfirmar={handleConfirmarAtribuicao}
          onCancelar={() => setColetaParaAtribuir(null)}
          onIrParaColetores={() => {
            setColetaParaAtribuir(null);
            setSecaoAtiva("coletores");
          }}
        />
      )}
    </div>
  );
};

export default PainelCooperativa;