import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import MenuLateral from "../../components/MenuLateral/MenuLateral";
import MapaOperacional from "../Mapa-cooperativa/MapaCooperativa";
import FilaColetas from "./Filacoleta";
import { ListaColetores, ListaConteineres } from "./ListasTabelas";
import { requisitar, rotas } from "../../services/api";

/** Seções do painel, exibidas no menu lateral. */
const ITENS_DO_MENU = [
  { chave: "coletas", rotulo: "Coletas", icone: "fas fa-recycle" },
  { chave: "mapa", rotulo: "Mapa Operacional", icone: "fas fa-map-marked-alt" },
];

/** De quanto em quanto tempo a fila de coletas é recarregada. */
const INTERVALO_DE_ATUALIZACAO_MS = 10_000;

/**
 * Traduz o status técnico do back-end para o rótulo exibido na fila.
 * O back-end guarda o status como texto livre, daí a tradução aqui.
 */
const ROTULO_DO_STATUS = {
  PENDENTE: "Pendente",
  COLETADO: "Concluída",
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
  quantidade: coleta.descricao?.match(/Coleta de (\d+) item/)?.[1] || 1,
  porte: coleta.descricao?.match(/porte (\w+)/)?.[1] || "Pequeno",
  status: ROTULO_DO_STATUS[coleta.status] ?? "Em andamento",
  coletorAtribuido: coleta.coletor?.nome ?? null,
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
  const [carregando, setCarregando] = useState(true);
  const [coletaParaAtribuir, setColetaParaAtribuir] = useState(null);

  /** Busca a fila de coletas na API. */
  const buscarColetas = async () => {
    try {
      const dados = await requisitar(rotas.listarColetas());
      if (Array.isArray(dados)) setColetas(dados.map(formatarColeta));
    } catch (erro) {
      console.error("Erro ao buscar as coletas:", erro);
    } finally {
      setCarregando(false);
    }
  };

  /* Recarrega a fila periodicamente: a cooperativa costuma deixar esta tela
     aberta enquanto os coletores trabalham. */
  useEffect(() => {
    buscarColetas();

    const intervalo = setInterval(buscarColetas, INTERVALO_DE_ATUALIZACAO_MS);
    return () => clearInterval(intervalo);
  }, []);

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

      <main className="flex-1 overflow-y-auto px-9 pb-[50px] pt-8">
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

            <h1 className="m-0 mb-1 text-[1.75rem] font-extrabold uppercase tracking-[2px] text-carvao-800">
              Painel da Cooperativa
            </h1>

            {/* A coluna tem largura máxima para as tabelas não esticarem demais
                em monitores largos, o que prejudicaria a leitura das linhas. */}
            <div className="flex w-full justify-center gap-[22px]">
              <div className="flex w-full max-w-[1000px] flex-col">
                {carregando ? (
                  <p>Carregando coletas...</p>
                ) : (
                  <FilaColetas
                    ref={refDaFila}
                    coletas={coletas}
                    onFinalizar={handleFinalizarColeta}
                    onExcluir={handleExcluirColeta}
                    onSelectColeta={iniciarAtribuicao}
                  />
                )}

                <ListaColetores
                  ref={refDosColetores}
                  estaAtribuindo={Boolean(coletaParaAtribuir)}
                  onSelect={(coletor) =>
                    handleAtribuirColetor(coletaParaAtribuir, coletor)
                  }
                  onCancelar={() => setColetaParaAtribuir(null)}
                />

                <ListaConteineres />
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
