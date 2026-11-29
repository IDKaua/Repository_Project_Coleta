import React, { useCallback, useEffect, useState } from "react";
import MapaMundi from "./Mapa";
import MapaDetalhes from "./Mapadetalhes";
import { requisitar, rotas } from "../../services/api";

/** De quanto em quanto tempo o mapa busca as posições de novo. */
const INTERVALO_DE_ATUALIZACAO_MS = 15_000;

/* A API devolve caminhões e pontos em formatos próprios; o mapa e a ficha
   lateral trabalham com uma lista só, de itens com `tipo`, `lat` e `lng`.
   O id leva o tipo na frente porque os números das duas listas se repetem. */
const caminhaoParaItem = (caminhao) => ({
  id: `caminhao-${caminhao.coletaId}`,
  tipo: "coleta",
  lat: caminhao.latitude,
  lng: caminhao.longitude,
  label: `Coleta #${caminhao.coletaId}`,
  motorista: caminhao.coletor ?? "Coletor",
  veiculo: caminhao.placaVeiculo || "Placa não informada",
  posicaoEm: caminhao.posicaoEm,
  destino: caminhao.destino,
});

const pontoParaItem = (ponto) => ({
  id: `ponto-${ponto.id}`,
  tipo: "conteiner",
  lat: ponto.latitude,
  lng: ponto.longitude,
  label: ponto.nome,
  endereco: ponto.endereco,
  capacidade: `${ponto.capacidadeKg.toLocaleString("pt-BR")} kg`,
  ocupacao: `${ponto.ocupacao}%`,
  atualizadoEm: ponto.atualizadoEm,
  cooperativa: ponto.cooperativa,
});

/** Um filtro do que aparece no mapa. */
const Filtro = ({ rotulo, marcado, aoMudar }) => (
  <label className="flex cursor-pointer items-center gap-2 text-[0.85rem] text-[#374151]">
    <input
      type="checkbox"
      checked={marcado}
      onChange={(evento) => aoMudar(evento.target.checked)}
      className="h-4 w-4 cursor-pointer accent-eco-600"
    />
    {rotulo}
  </label>
);

/**
 * Mapa operacional.
 *
 * Os pontos de entrega (PEV) são os que as cooperativas cadastram no painel.
 * Os caminhões são as coletas da cooperativa com coletor a caminho, na última
 * posição que o GPS dele mandou. Antes tudo isso era inventado, fixo em
 * dadosMapa.js.
 *
 * Abre em dois lugares:
 *  - dentro do painel da cooperativa (`embedded`): caminhões e pontos;
 *  - sozinho, em /mapa-cooperativa, para o morador: só os pontos de entrega,
 *    para ele saber onde deixar o lixo eletrônico. O back-end nem manda os
 *    caminhões para quem não é cooperativa.
 *
 * @param {boolean} embedded Verdadeiro quando exibido dentro do painel.
 */
export default function MapaOperacional({ embedded = false }) {
  const [caminhoes, setCaminhoes] = useState([]);
  const [pontos, setPontos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const [mostrarCaminhoes, setMostrarCaminhoes] = useState(true);
  const [mostrarPontos, setMostrarPontos] = useState(true);
  const [selecionado, setSelecionado] = useState(null);

  const buscar = useCallback(async () => {
    try {
      const mapa = await requisitar(rotas.mapa());
      setCaminhoes(mapa?.caminhoes ?? []);
      setPontos(mapa?.pontosDeEntrega ?? []);
      setErro(null);
    } catch (falha) {
      console.error("Erro ao carregar o mapa:", falha);
      setErro("Não foi possível carregar o mapa agora.");
    } finally {
      setCarregando(false);
    }
  }, []);

  // Os caminhões andam: o mapa busca de novo de tempos em tempos
  useEffect(() => {
    buscar();
    const intervalo = setInterval(buscar, INTERVALO_DE_ATUALIZACAO_MS);
    return () => clearInterval(intervalo);
  }, [buscar]);

  // Só vai para o mapa o caminhão que já mandou alguma posição
  const caminhoesNoMapa = caminhoes.filter((c) => c.latitude != null).map(caminhaoParaItem);
  const semSinal = caminhoes.filter((c) => c.latitude == null);

  const itens = [
    ...(embedded && mostrarCaminhoes ? caminhoesNoMapa : []),
    ...(mostrarPontos ? pontos.map(pontoParaItem) : []),
  ];

  /* A ficha mostra a versão mais nova do item escolhido: o caminhão pode ter
     andado desde o clique. Se ele sumiu (a coleta foi concluída), a ficha
     volta ao aviso inicial. */
  const selecionadoAtual = selecionado ? itens.find((item) => item.id === selecionado.id) ?? null : null;

  return (
    /* Quando embutida no painel, a tela mãe já reservou o espaço do cabeçalho;
       reservar de novo empurraria o conteúdo para baixo sem motivo. Aberta
       sozinha em /mapa-cooperativa, ela precisa reservar por conta própria. */
    <div
      className={`flex min-h-screen flex-col bg-[#dcf2e3] text-carvao-900 font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]
                  ${embedded ? "" : "pt-cabecalho"}`}
    >
      <main className="mx-auto flex w-full min-w-0 max-w-[1200px] flex-1 flex-col gap-[18px] p-2 pb-5 md:p-7">
        <div className="mb-1">
          <h1 className="mt-0 text-xl font-black uppercase leading-tight tracking-[1px] text-carvao-900 md:-mt-5 md:text-2xl md:tracking-[2px]">
            {embedded ? "Monitoramento urbano" : "Pontos de entrega"}{" "}
            <span className="font-medium tracking-[1px]">- Maceió/AL</span>
          </h1>
          <p className="mt-1 text-[0.85rem] text-[#6b7280]">
            {embedded
              ? "Seus coletores em rota e os pontos de entrega cadastrados pelas cooperativas."
              : "Leve seu lixo eletrônico a um destes pontos, sem precisar agendar coleta."}
          </p>
        </div>

        {/* Filtros e avisos: a cooperativa escolhe o que ver */}
        {embedded && (
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Filtro
              rotulo={`Caminhões em rota (${caminhoesNoMapa.length})`}
              marcado={mostrarCaminhoes}
              aoMudar={setMostrarCaminhoes}
            />
            <Filtro
              rotulo={`Pontos de entrega (${pontos.length})`}
              marcado={mostrarPontos}
              aoMudar={setMostrarPontos}
            />
          </div>
        )}

        {embedded && semSinal.length > 0 && (
          <p className="m-0 rounded-lg bg-white/70 px-3 py-2 text-center text-xs text-[#6b7280]">
            <i className="fas fa-satellite-dish mr-1.5"></i>
            {semSinal.length === 1
              ? `A coleta #${semSinal[0].coletaId} tem coletor designado, mas ele ainda não iniciou a rota.`
              : `${semSinal.length} coletas têm coletor designado, mas a rota ainda não foi iniciada.`}
          </p>
        )}

        {erro && <p className="m-0 text-center text-sm text-[#991b1b]">{erro}</p>}

        {!carregando && !erro && itens.length === 0 && (
          <p className="m-0 text-center text-sm text-[#6b7280]">
            {embedded
              ? "Nada para mostrar ainda. Cadastre pontos de entrega na aba Coletas, em \"Pontos de entrega\"."
              : "Nenhum ponto de entrega cadastrado ainda."}
          </p>
        )}

        <div className="flex min-h-0 flex-1 flex-col gap-[18px] md:flex-row">
          <MapaMundi items={itens} selected={selecionadoAtual} onSelect={setSelecionado} />
          <MapaDetalhes selected={selecionadoAtual} />
        </div>
      </main>
    </div>
  );
}
