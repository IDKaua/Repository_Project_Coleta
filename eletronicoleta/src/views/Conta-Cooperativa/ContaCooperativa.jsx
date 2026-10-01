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
      <div className="flex w-full">
        <aside
          className="sticky top-cabecalho flex h-[calc(100vh-var(--spacing-cabecalho))] w-60 shrink-0 flex-col
                     overflow-y-auto border-r border-[#e5e7eb] bg-white"
        >
          <div className="flex items-center gap-2.5 border-b border-[#e5e7eb] px-[22px] py-6 text-xl font-extrabold text-carvao-800">
            <span className="text-2xl text-eco-600">♺</span>
            <span className="tracking-[1px]">EcoTec</span>
          </div>

          <div className="p-3">
            <p className="px-3 pb-2 pt-2.5 text-[10px] font-bold uppercase tracking-[3px] text-[#9ca3af]">
              Operações
            </p>

            {MENU.map((item) => {
              const estaAtivo = abaAtiva === item.chave;

              return (
                <button
                  key={item.chave}
                  type="button"
                  onClick={() => setAbaAtiva(item.chave)}
                  className={`mb-1 flex w-full cursor-pointer items-center gap-2.5 rounded-[10px]
                              border-0 px-[14px] py-[11px] text-left text-sm transition-all duration-200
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

        <main className="flex flex-1 flex-col items-center px-12 pb-[50px] pt-9">
          <h1 className="mb-6 text-center text-[1.75rem] font-extrabold uppercase tracking-[3px] text-carvao-800">
            Painel da Cooperativa
          </h1>

          <div className="w-full max-w-[800px] rounded-[20px] border border-[#e8e8e8] bg-white p-10 shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
            {renderizarPainel()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ContaCooperativa;
