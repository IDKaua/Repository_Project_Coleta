import React from "react";
import { User, Mail, Phone, FileText, Pencil } from "lucide-react";
import { TITULO_SECAO } from "./estilos";

/* Dados de contato da cooperativa.
   ATENÇÃO: valores fixos — ainda não vêm do cadastro nem da API. */
const DADOS_OPERACIONAIS = [
  { rotulo: "Responsável", valor: "Maria Santos", Icone: User },
  { rotulo: "E-mail", valor: "maria.santos@reciclavale.coop", Icone: Mail },
  { rotulo: "Telefone", valor: "(11) 91234-5678", Icone: Phone },
  { rotulo: "CNPJ", valor: "12.345.678/0001-90", Icone: FileText },
];

/**
 * Painel "Dados Operacionais": informações de contato da cooperativa, cada
 * uma com um atalho de edição.
 */
const CoopDados = () => (
  <div>
    <h2 className={TITULO_SECAO}>Dados Operacionais Resumidos</h2>

    <div className="mt-2 flex flex-col gap-2.5">
      {DADOS_OPERACIONAIS.map((dado) => (
        <div
          key={dado.rotulo}
          className="flex items-center justify-between rounded-[10px] border border-[#e5e7eb]
                     bg-[#f9fafb] px-4 py-3 transition-colors duration-200 hover:border-eco-600"
        >
          <div className="flex items-center gap-3">
            <span className="flex text-[#6b7280]">
              <dado.Icone size={18} />
            </span>
            <span className="text-sm text-[#374151]">
              <strong className="text-carvao-900">{dado.rotulo}:</strong> {dado.valor}
            </span>
          </div>

          <button
            type="button"
            title="Editar"
            className="flex cursor-pointer items-center rounded-md border-0 bg-transparent p-1
                       text-[#9ca3af] transition-all duration-200 hover:bg-eco-50 hover:text-eco-600"
          >
            <Pencil size={15} />
          </button>
        </div>
      ))}
    </div>
  </div>
);

export default CoopDados;
