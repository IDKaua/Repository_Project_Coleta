import React, { useState } from "react";
import { User, BookText, BarChart3 } from "lucide-react";

import CoopPerfil from "./CoopPerfil";
import CoopColetas from "./CoopColetas";
import CoopDados from "./CoopDados";

/** Painéis disponíveis no menu lateral desta área. */
const MENU = [
  { chave: "perfil", rotulo: "Perfil da Cooperativa", Icone: User },
  { chave: "coletas", rotulo: "Histórico de Coletas", Icone: BookText },
  { chave: "dados", rotulo: "Dados Operacionais", Icone: BarChart3 },
];

/**
 * Área de conta da cooperativa.
 *
 * O menu lateral daqui é parecido com o da Minha Conta e o do Painel, mas tem
 * largura, logotipo e ícones próprios — por isso não usa o componente
 * MenuLateral compartilhado. Unificar o visual das três barras é uma decisão
 * de design a ser tomada, não uma consequência da migração de CSS.
 */
const ContaCooperativa = () => {
  const [abaAtiva, setAbaAtiva] = useState("perfil");

  const renderizarPainel = () => {
    switch (abaAtiva) {
      case "perfil":
        return <CoopPerfil />;
      case "coletas":
        return <CoopColetas />;
      case "dados":
        return <CoopDados />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#dcf2e3] pt-cabecalho font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]">
      <div className="flex w-full flex-col md:flex-row">
        {/* No celular a barra vira uma faixa de abas presa sob o cabeçalho,
            como em Minha Conta. Antes ela mantinha os 240px e empurrava o
            conteúdo para fora da tela. */}
        <aside
          className="sticky top-cabecalho z-[1050] flex w-full shrink-0 flex-col border-b border-[#e5e7eb] bg-white
                     md:z-auto md:h-[calc(100vh-var(--spacing-cabecalho))] md:w-60 md:overflow-y-auto
                     md:border-b-0 md:border-r"
        >
          <div className="hidden items-center gap-2.5 border-b border-[#e5e7eb] px-[22px] py-6 text-xl font-extrabold text-carvao-800 md:flex">
            <span className="text-2xl text-eco-600">♺</span>
            <span className="tracking-[1px]">EcoTec</span>
          </div>

          <div className="flex gap-2 overflow-x-auto px-4 py-2.5 md:block md:overflow-visible md:p-3">
            <p className="hidden px-3 pb-2 pt-2.5 text-[10px] font-bold uppercase tracking-[3px] text-[#9ca3af] md:block">
              Operações
            </p>

            {MENU.map((item) => {
              const estaAtivo = abaAtiva === item.chave;

              return (
                <button
                  key={item.chave}
                  type="button"
                  onClick={(evento) => {
                    setAbaAtiva(item.chave);
                    // Na faixa do celular, traz a aba tocada para dentro da tela
                    evento.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                  }}
                  className={`flex w-auto shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-[10px]
                              border-0 px-[14px] py-2 text-left text-sm transition-all duration-200
                              md:mb-1 md:w-full md:py-[11px]
                              ${
                                estaAtivo
                                  ? "bg-eco-600 font-bold text-white shadow-[0_4px_12px_rgba(67,142,68,0.25)]"
                                  : "bg-transparent font-medium text-[#4b5563] hover:bg-eco-50 hover:text-eco-600"
                              }`}
                >
                  <item.Icone size={18} className="shrink-0" /> {item.rotulo}
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col items-center px-4 pb-[50px] pt-6 md:px-12 md:pt-9">
          <h1 className="mb-6 text-center text-[1.35rem] font-extrabold uppercase leading-tight tracking-[2px] text-carvao-800 md:text-[1.75rem] md:tracking-[3px]">
            Painel da Cooperativa
          </h1>

          <div className="w-full max-w-[800px] rounded-[20px] border border-[#e8e8e8] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] md:p-10">
            {renderizarPainel()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ContaCooperativa;
