import React, { useEffect, useRef } from "react";

/**
 * Menu lateral das áreas logadas.
 *
 * A mesma barra existia duplicada em dois arquivos CSS — um para a área do
 * morador e outro para o painel da cooperativa — com os mesmos 210px, o mesmo
 * logotipo e os mesmos itens verdes. Aqui ela é um componente só.
 *
 * @param {Array}    itens         Itens do menu: { chave, rotulo, icone }.
 * @param {string}   ativo         `chave` do item em destaque.
 * @param {Function} aoSelecionar  Recebe o item clicado.
 * @param {boolean}  colapsavel    Quando verdadeiro, a barra encolhe para uma
 *                                 faixa de ícones em telas estreitas. Quando
 *                                 falso, vira uma faixa horizontal no topo.
 */
const MenuLateral = ({ itens, ativo, aoSelecionar, colapsavel = false }) => {
  /* Na faixa de abas do celular, a aba ativa pode estar fora da tela (quem
     chega da Loja já cai em "Meus Cupons", a penúltima). Rola só a faixa,
     de lado, até ela aparecer; nada acontece se ela já está visível. */
  const refFaixa = useRef(null);

  useEffect(() => {
    const faixa = refFaixa.current;
    const botaoAtivo = faixa?.querySelector('[aria-current="page"]');
    if (!faixa || !botaoAtivo || faixa.scrollWidth <= faixa.clientWidth) return;

    const fimDoBotao = botaoAtivo.offsetLeft + botaoAtivo.offsetWidth;
    if (botaoAtivo.offsetLeft < faixa.scrollLeft || fimDoBotao > faixa.scrollLeft + faixa.clientWidth) {
      faixa.scrollTo({ left: botaoAtivo.offsetLeft - 16, behavior: "smooth" });
    }
  }, [ativo]);

  /* Colapsável: 64px de ícones no celular, 210px a partir de 900px.
     Não colapsável: no celular vira uma faixa de abas que rola para o lado,
     presa logo abaixo do cabeçalho; 210px de barra a partir de 768px. Antes
     ela empilhava logo, título e itens, e ocupava quase a tela inteira antes
     do conteúdo aparecer. */
  const classesDaBarra = colapsavel
    ? "w-16 pb-6 pt-7 min-[900px]:w-[210px]"
    : "sticky top-cabecalho z-[1050] w-full border-b md:z-auto md:w-[210px] md:border-b-0 md:pb-6 md:pt-7";

  const esconderTextoNoCelular = colapsavel ? "hidden min-[900px]:inline" : "";

  // Logo e "Operações" não cabem na faixa de abas do celular
  const exibicaoDoLogo = colapsavel ? "flex" : "hidden md:flex";

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-[#e2e8e2] bg-white
                  shadow-[2px_0_12px_rgba(67,142,68,0.07)]
                  md:sticky md:top-cabecalho md:h-[calc(100vh-var(--spacing-cabecalho))] md:overflow-y-auto
                  ${classesDaBarra}`}
    >
      {/* Logotipo — no modo colapsado só o ícone permanece visível */}
      <div
        className={`mb-2.5 items-center gap-2.5 border-b border-[#e5e7eb] pb-7 ${exibicaoDoLogo}
                    ${colapsavel ? "justify-center px-0 min-[900px]:justify-start min-[900px]:px-[22px]" : "px-[22px]"}`}
      >
        <i className="fas fa-recycle text-[22px] text-eco-600"></i>
        <span
          className={`text-xl font-extrabold tracking-[1px] text-carvao-800 ${esconderTextoNoCelular}`}
        >
          EcoTech
        </span>
      </div>

      <p
        className={`px-[22px] pb-2 pt-2.5 text-[10px] font-bold uppercase tracking-[3px] text-[#9ca3af]
                    ${esconderTextoNoCelular} ${colapsavel ? "" : "hidden md:block"}`}
      >
        Operações
      </p>

      <nav
        ref={refFaixa}
        className={
          colapsavel
            ? "flex flex-col gap-1 px-3"
            : "flex flex-row gap-2 overflow-x-auto px-4 py-2.5 md:flex-col md:gap-1 md:overflow-visible md:px-3 md:py-0"
        }
      >
        {itens.map((item) => {
          const estaAtivo = ativo === item.chave;

          return (
            <button
              key={item.chave}
              type="button"
              onClick={() => aoSelecionar(item)}
              title={item.rotulo}
              aria-current={estaAtivo ? "page" : undefined}
              className={`flex cursor-pointer items-center gap-3 rounded-[10px] border-0
                          px-[14px] py-[11px] text-left text-sm transition-all duration-200
                          ${colapsavel ? "w-full justify-center p-3 min-[900px]:justify-start min-[900px]:px-[14px] min-[900px]:py-[11px]" : "w-auto shrink-0 whitespace-nowrap py-2 md:w-full md:py-[11px]"}
                          ${
                            estaAtivo
                              ? "bg-eco-600 font-bold text-white shadow-[0_4px_12px_rgba(67,142,68,0.25)]"
                              : "bg-transparent font-medium text-[#4b5563] hover:bg-eco-50 hover:text-eco-600"
                          }`}
            >
              <i className={`${item.icone} w-[18px] text-center text-[15px]`}></i>
              <span className={esconderTextoNoCelular}>{item.rotulo}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default MenuLateral;
