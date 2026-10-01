import React, { useState, useEffect } from "react";
import MapCard from "./MapCard/MapCard";
import ClienteInfo from "./ClienteInfo/ClienteInfo";
import ColetaDetails from "./ColetaDetails/ColetaDetails";
import { requisitar, rotas } from "../../services/api";
import { lerUsuarioLogado } from "../../services/autenticacao";

/**
 * Painel do coletor em campo.
 *
 * Mostra a coleta atribuída a ele: quem solicitou, o que será recolhido e o
 * mapa com a rota até o local. Ao chegar ao destino, o mapa avisa e a coluna
 * da esquerda passa a exibir a confirmação de coleta concluída.
 */
function Coletor() {
  const [coleta, setColeta] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [coletado, setColetado] = useState(false);

  /**
   * Busca a coleta ativa deste coletor.
   * A API devolve uma lista; como o coletor atende uma por vez, usamos a
   * primeira.
   */
  useEffect(() => {
    const usuario = lerUsuarioLogado();

    if (!usuario || usuario.tipoUsuario !== "COLETOR") {
      setCarregando(false);
      return;
    }

    const buscarColetaAtribuida = async () => {
      try {
        const dados = await requisitar(rotas.coletasAtivasDoColetor(usuario.id));
        setColeta(Array.isArray(dados) ? dados[0] ?? null : null);
      } catch (erro) {
        console.error("Erro ao buscar a coleta do coletor:", erro);
        setColeta(null);
      } finally {
        setCarregando(false);
      }
    };

    buscarColetaAtribuida();
  }, []);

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
          <ClienteInfo coleta={coleta} carregando={carregando} />
          <ColetaDetails
            coleta={coleta}
            coletado={coletado}
            carregando={carregando}
          />
        </div>

        <div className="order-1 md:order-2">
          <MapCard
            coleta={coleta}
            coletaId={coleta?.id}
            onChegou={() => setColetado(true)}
            coletado={coletado}
          />
        </div>
      </div>
    </div>
  );
}

export default Coletor;
