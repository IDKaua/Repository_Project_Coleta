import React from "react";
import { CheckCircle2, Truck, XCircle, Download } from "lucide-react";
import { CELULA, CELULA_CABECALHO, TABELA, TITULO_SECAO } from "./estilos";

/* Histórico de exemplo.
   ATENÇÃO: dado fixo — esta tela ainda não consulta a API. */
const COLETAS_DE_EXEMPLO = [
  { id: 1, data: "03/07/2023", peso: "500kg", situacao: "processado" },
  { id: 2, data: "06/07/2023", peso: "1200kg", situacao: "triagem" },
  { id: 3, data: "03/07/2023", peso: "50kg", situacao: "recusado" },
];

/** Rótulo, ícone e cor de cada situação da coleta. */
const APARENCIA_DA_SITUACAO = {
  processado: { rotulo: "Processado", Icone: CheckCircle2, cor: "text-[#065f46]" },
  triagem: { rotulo: "Em Triagem", Icone: Truck, cor: "text-[#92400e]" },
  recusado: { rotulo: "Não Aceito", Icone: XCircle, cor: "text-[#991b1b]" },
};

const COLUNAS = ["Data ▾", "Itens (kg)", "Status", "Comprovante"];

/**
 * Painel "Histórico de Coletas" da cooperativa: o que já foi recebido, com o
 * peso, a situação do material e o comprovante de destinação.
 */
const CoopColetas = () => (
  <div>
    <h2 className={TITULO_SECAO}>Histórico de Coletas</h2>

    <table className={TABELA}>
      <thead>
        <tr>
          {COLUNAS.map((coluna) => (
            <th key={coluna} className={CELULA_CABECALHO}>
              {coluna}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {COLETAS_DE_EXEMPLO.map((coleta) => {
          const { rotulo, Icone, cor } = APARENCIA_DA_SITUACAO[coleta.situacao];

          return (
            <tr key={coleta.id} className="hover:bg-[#f9fafb]">
              {/* data-rotulo: o nome da coluna no cartão do celular */}
              <td className={CELULA} data-rotulo="Data">{coleta.data}</td>
              <td className={CELULA} data-rotulo="Itens (kg)">{coleta.peso}</td>

              <td className={CELULA} data-rotulo="Status">
                <div className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${cor}`}>
                  <Icone size={16} />
                  <span>{rotulo}</span>
                </div>
              </td>

              <td className={CELULA} data-rotulo="Comprovante">
                <button
                  type="button"
                  title="Baixar comprovante"
                  className="inline-flex cursor-pointer items-center rounded-md border border-[#e5e7eb]
                             bg-[#f9fafb] px-2.5 py-1.5 text-[#6b7280] transition-all duration-200
                             hover:border-eco-600 hover:bg-eco-50 hover:text-eco-600"
                >
                  <Download size={16} />
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default CoopColetas;
