import React, { useState } from "react";
import { IconRecycle } from "./Mapaicones";
import MapaMundi from "./Mapa";
import MapaDetalhes from "./Mapadetalhes";
import { COLETAS_EM_ROTA, PONTOS_DE_ENTREGA } from "./dadosMapa";

/** Links da barra própria desta tela (só aparece fora do painel). */
const LINKS_DA_NAVBAR = [
  "Inicio",
  "Serviços",
  "Parceiros",
  "Funções",
  "Campanha",
  "Sobre Nós",
];

/**
 * Mapa operacional da cooperativa.
 *
 * Mostra, sobre o mapa de Maceió, os caminhões em rota e os pontos de entrega
 * (PEV). Clicar num marcador abre a ficha do ativo no painel à direita.
 *
 * @param {boolean} embedded Verdadeiro quando exibido dentro do painel da
 *                           cooperativa — nesse caso a barra e o menu próprios
 *                           desta tela ficam de fora, para não duplicar o que
 *                           o painel já oferece.
 */
export default function MapaOperacional({ embedded = false }) {
  const [mostrarColetas, setMostrarColetas] = useState(true);
  const [mostrarConteineres, setMostrarConteineres] = useState(true);
  const [selecionado, setSelecionado] = useState(null);

  /* Os filtros da barra lateral decidem o que vai para o mapa. */
  const itens = [
    ...(mostrarColetas ? COLETAS_EM_ROTA : []),
    ...(mostrarConteineres ? PONTOS_DE_ENTREGA : []),
  ];

  /** Um filtro da barra lateral. */
  const filtro = (rotulo, marcado, aoMudar) => (
    <label className="flex cursor-pointer items-center gap-2 px-0.5 py-1 text-[0.85rem] text-[#374151]">
      <input
        type="checkbox"
        checked={marcado}
        onChange={(evento) => aoMudar(evento.target.checked)}
        className="h-4 w-4 cursor-pointer accent-eco-600"
      />
      {rotulo}
    </label>
  );

  return (
    /* Quando embutida no painel, a tela mãe já reservou o espaço do cabeçalho;
       reservar de novo empurraria o conteúdo para baixo sem motivo. Aberta
       sozinha em /mapa-cooperativa, ela precisa reservar por conta própria. */
    <div
      className={`flex min-h-screen flex-col bg-[#dcf2e3] text-carvao-900 font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]
                  ${embedded ? "" : "pt-cabecalho"}`}
    >
      {/* ATENÇÃO: esta barra é uma segunda navegação, própria desta tela, que
          duplica o cabeçalho principal do sistema. Como a tela não reserva
          espaço para o cabeçalho fixo, ela acaba escondida atrás dele. Foi
          mantida como estava; removê-la é uma decisão de produto. */}
      {!embedded && (
        <nav className="sticky top-0 z-[100] flex h-14 items-center justify-between bg-[#2d6a2d] px-8 shadow-[0_2px_10px_rgba(0,0,0,0.25)]">
          <div className="flex items-center gap-2 text-[1.1rem] font-extrabold tracking-[1px] text-white [&_svg]:text-[#7ee07f]">
            <IconRecycle />
            <span>EcoTech Maceió</span>
          </div>

          <ul className="hidden list-none gap-1.5 md:flex">
            {LINKS_DA_NAVBAR.map((link) => (
              <li key={link}>
                <a
                  href="#"
                  className="rounded-md px-2.5 py-1.5 text-[0.85rem] font-medium text-[#c8e6ca] no-underline
                             transition-colors duration-200 hover:bg-white/10 hover:text-white"
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="flex cursor-pointer items-center gap-1.5 rounded-[20px] border-0 bg-eco-600
                       px-4 py-[7px] text-[0.82rem] font-bold text-white
                       transition-colors duration-200 hover:bg-[#2d6a2d]"
          >
            Faça Login
          </button>
        </nav>
      )}

      <div className="flex flex-1 flex-col md:flex-row">
        {!embedded && (
          <aside
            className="flex w-full flex-row flex-wrap gap-3 border-b border-[#e5e7eb] bg-white p-3
                       md:w-60 md:min-w-[220px] md:flex-col md:gap-6 md:border-b-0 md:border-r md:px-4 md:py-6"
          >
            <section className="flex flex-col gap-2">
              <h4 className="mb-1 text-[0.7rem] font-extrabold uppercase tracking-[2px] text-[#6b7280]">
                Operações locais
              </h4>

              <ul className="flex list-none flex-col gap-0.5">
                {/* Único item por enquanto; a lista existe para receber outras
                    seções operacionais no futuro. */}
                <li className="flex cursor-pointer items-center gap-2 rounded-lg border-l-[3px] border-l-eco-600 bg-[#e8f5e9] px-3 py-[9px] text-[0.87rem] font-bold text-[#2d6a2d]">
                  Mapas
                </li>
              </ul>
            </section>

            <section className="flex flex-col gap-2">
              <h4 className="mb-1 text-[0.8rem] font-bold text-[#374151]">
                Filtros de Área
              </h4>

              {filtro("Caminhões em Rota", mostrarColetas, setMostrarColetas)}
              {filtro("Pontos de Entrega (PEV)", mostrarConteineres, setMostrarConteineres)}
            </section>
          </aside>
        )}

        <main className="flex min-w-0 flex-1 flex-col gap-[18px] overflow-auto p-2 pb-5 md:p-7">
          <div className="mb-1">
            <h1 className="mt-0 text-xl font-black uppercase leading-tight tracking-[1px] text-carvao-900 md:-mt-5 md:text-2xl md:tracking-[2px]">
              Monitoramento urbano{" "}
              <span className="font-medium tracking-[1px]">- Maceió/AL</span>
            </h1>
            <p className="mt-1 text-[0.85rem] text-[#6b7280]">
              Acompanhamento em tempo real dos ativos na capital alagoana.
            </p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-[18px] md:flex-row">
            <MapaMundi
              items={itens}
              selected={selecionado}
              onSelect={setSelecionado}
            />
            <MapaDetalhes selected={selecionado} />
          </div>
        </main>
      </div>
    </div>
  );
}
