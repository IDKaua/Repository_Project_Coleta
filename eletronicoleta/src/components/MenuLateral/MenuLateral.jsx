import React from "react";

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
  /* Colapsável: 64px de ícones no celular, 210px a partir de 900px.
     Não colapsável: largura total no celular, 210px a partir de 768px. */
  const classesDaBarra = colapsavel
    ? "w-16 min-[900px]:w-[210px]"
    : "w-full md:w-[210px]";

  const esconderTextoNoCelular = colapsavel ? "hidden min-[900px]:inline" : "";

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-[#e2e8e2] bg-white pb-6 pt-7
                  shadow-[2px_0_12px_rgba(67,142,68,0.07)]
                  md:sticky md:top-cabecalho md:h-[calc(100vh-var(--spacing-cabecalho))] md:overflow-y-auto
                  ${classesDaBarra}`}
    >
      {/* Logotipo — no modo colapsado só o ícone permanece visível */}
      <div
        className={`mb-2.5 flex items-center gap-2.5 border-b border-[#e5e7eb] pb-7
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
                    ${esconderTextoNoCelular}`}
      >
        Operações
      </p>

      <nav className="flex flex-col gap-1 px-3">
        {itens.map((item) => {
          const estaAtivo = ativo === item.chave;

          return (
            <button
              key={item.chave}
              type="button"
              onClick={() => aoSelecionar(item)}
              title={item.rotulo}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] border-0
                          px-[14px] py-[11px] text-left text-sm transition-all duration-200
                          ${colapsavel ? "justify-center p-3 min-[900px]:justify-start min-[900px]:px-[14px] min-[900px]:py-[11px]" : ""}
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
