import React, { useState, useEffect } from "react";
import MapCard from "./MapCard/MapCard";
import ClienteInfo from "./ClienteInfo/ClienteInfo";
import ColetaDetails from "./ColetaDetails/ColetaDetails";
import { requisitar, rotas } from "../../services/api";
import { lerUsuarioLogado } from "../../services/autenticacao";
import { ehAtiva } from "../../constants/statusColeta";

/**
 * Painel do coletor em campo.
 *
 * Mostra a coleta que ele está atendendo: quem solicitou, o que será recolhido
 * e o mapa com a rota até o local. Ao chegar ao destino, o mapa avisa e a coluna
 * da esquerda passa a exibir a confirmação de coleta concluída.
 *
 * Quando a cooperativa atribui mais de uma coleta ao mesmo coletor, todas ficam
 * disponíveis: um seletor no topo permite escolher qual atender, e ao concluir
 * uma delas a tela oferece seguir para a próxima.
 */
function Coletor() {
  const [coletas, setColetas] = useState([]);
  const [idEmAtendimento, setIdEmAtendimento] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [coletado, setColetado] = useState(false);

  // Chegar ao destino e concluir a coleta são coisas diferentes: só depois de
  // concluir é que faz sentido oferecer a próxima da fila.
  const [finalizada, setFinalizada] = useState(false);

  // A coleta que está na tela. Guardamos o id, e não a posição na lista, porque
  // a lista encolhe conforme as coletas vão sendo concluídas.
  const coleta = coletas.find((item) => item.id === idEmAtendimento) ?? null;

  /**
   * Busca as coletas ativas deste coletor.
   * A API devolve todas; antes a tela usava apenas a primeira, e as demais
   * ficavam invisíveis para sempre — o morador esperava por uma coleta que o
   * coletor nem sabia que existia.
   */
  useEffect(() => {
    const usuario = lerUsuarioLogado();

    if (!usuario || usuario.tipoUsuario !== "COLETOR") {
      setCarregando(false);
      return;
    }

    const buscarColetasAtribuidas = async () => {
      try {
        /* O back-end identifica o coletor pelo token. Aqui ficam só as que
           ele ainda precisa atender; as concluídas saem da tela. */
        const dados = await requisitar(rotas.minhasColetas());
        const lista = Array.isArray(dados)
          ? dados.filter((item) => ehAtiva(item.status))
          : [];

        setColetas(lista);
        setIdEmAtendimento(lista[0]?.id ?? null);
      } catch (erro) {
        console.error("Erro ao buscar as coletas do coletor:", erro);
        setColetas([]);
      } finally {
        setCarregando(false);
      }
    };

    buscarColetasAtribuidas();
  }, []);

  /** Passa a atender outra coleta da lista. */
  const trocarColeta = (id) => {
    setIdEmAtendimento(id);
    setColetado(false);
    setFinalizada(false);
  };

  /** Tira da fila a coleta concluída e abre a próxima, se houver. */
  const irParaProxima = () => {
    const restantes = coletas.filter((item) => item.id !== idEmAtendimento);

    setColetas(restantes);
    setIdEmAtendimento(restantes[0]?.id ?? null);
    setColetado(false);
    setFinalizada(false);
  };

  const quantidadeRestante = coletas.length - 1;

  return (
    /* `pt-cabecalho` reserva a altura do cabeçalho fixo. Sem ele, esta tela
       começava no topo da janela: o título ficava escondido atrás do cabeçalho
       e os controles de zoom do mapa passavam por cima dele ao rolar a página. */
    <div className="box-border min-h-screen w-full bg-[linear-gradient(135deg,#d4e8d4_0%,#e8f0e8_100%)] px-3 pb-4 pt-cabecalho font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif] md:px-5 md:pb-[30px]">
      <h1 className="m-0 mb-4 text-center text-xl font-bold tracking-[1px] text-[#333] md:mb-6 md:text-2xl md:tracking-[2px] lg:text-[28px]">
        RASTREAMENTO DA COLETA
      </h1>

      {/* No celular o mapa aparece primeiro (ordem invertida); a partir de
          768px a coluna de informações volta para a esquerda e, no desktop
          (lg), ganha os 380px que tinha no CSS original.

          Os prefixos `md:` e `lg:` são usados de propósito no lugar de um
          `min-[1025px]:` arbitrário: variantes nomeadas são ordenadas pelo
          Tailwind na sequência certa, enquanto uma arbitrária pode acabar
          gerada antes do `md:` e perder a disputa em telas largas. */}
      <div className="mx-auto grid max-w-[1300px] grid-cols-1 items-start gap-3.5 md:grid-cols-[320px_1fr] md:gap-4 lg:grid-cols-[380px_1fr] lg:gap-5">
        <div className="order-2 flex min-w-0 flex-col gap-4 md:order-1">
          {/* Só aparece quando há mais de uma coleta para atender. */}
          {coletas.length > 1 && (
            <div className="rounded-2xl border-2 border-[#e2e8f0] bg-white p-4">
              <p className="m-0 mb-2.5 text-sm font-bold text-[#333]">
                {coletas.length} coletas atribuídas a você
              </p>

              <div className="flex flex-wrap gap-2">
                {coletas.map((item, indice) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => trocarColeta(item.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                      item.id === idEmAtendimento
                        ? "border-eco-600 bg-eco-600 text-white"
                        : "border-[#e2e8f0] bg-white text-[#555] hover:bg-[#f9fafb]"
                    }`}
                  >
                    Coleta {indice + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          <ClienteInfo coleta={coleta} carregando={carregando} />
          <ColetaDetails
            coleta={coleta}
            coletado={coletado}
            carregando={carregando}
          />

          {/* Depois de concluir, o coletor segue para a coleta seguinte sem
              precisar recarregar a página. */}
          {finalizada && quantidadeRestante > 0 && (
            <button
              type="button"
              onClick={irParaProxima}
              className="rounded-xl bg-eco-600 px-4 py-3 text-base font-bold text-white transition-colors hover:bg-eco-700"
            >
              {`Ir para a próxima coleta (${quantidadeRestante} restante${quantidadeRestante > 1 ? "s" : ""})`}
            </button>
          )}
        </div>

        <div className="order-1 md:order-2">
          {/* A `key` remonta o mapa ao trocar de coleta. Sem ela, o GPS, o
              WebSocket e o cronômetro da coleta anterior continuariam rodando
              em cima da nova. */}
          <MapCard
            key={coleta?.id ?? "sem-coleta"}
            coleta={coleta}
            coletaId={coleta?.id}
            onChegou={() => setColetado(true)}
            onFinalizada={() => {
              setColetado(true);
              setFinalizada(true);
            }}
            coletado={coletado}
          />
        </div>
      </div>
    </div>
  );
}

export default Coletor;
