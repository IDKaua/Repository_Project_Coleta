import React, { useEffect, useState } from "react";
import { CheckCircle2, Filter, Truck } from "lucide-react";
import { requisitar, rotas } from "../../services/api";
import { STATUS } from "../../constants/statusColeta";
import { CELULA, CELULA_CABECALHO, TABELA, TITULO_SECAO } from "./estilos";

/** Rótulo, ícone e cor de cada etapa depois que o material saiu da casa do morador. */
const APARENCIA_DA_ETAPA = {
  [STATUS.COLETADO]: { rotulo: "Recolhida", Icone: Truck, cor: "text-[#92400e]" },
  [STATUS.EM_TRIAGEM]: { rotulo: "Em triagem", Icone: Filter, cor: "text-[#075985]" },
  [STATUS.DESTINADO]: { rotulo: "Destinada", Icone: CheckCircle2, cor: "text-[#065f46]" },
};

const COLUNAS = ["Recolhida em", "Equipamento", "Peso", "Status", "Destino"];

/** "14/10/2026", ou "—" para coletas antigas, sem a data. */
const formatarData = (instante) => (instante ? new Date(instante).toLocaleDateString("pt-BR") : "—");

/**
 * Painel "Histórico de Coletas" da cooperativa: o que ela já recolheu, a
 * etapa da triagem, o peso e o destino do material.
 *
 * Antes era uma lista fixa de exemplo, de 2023. As ações (iniciar e concluir
 * a triagem) ficam na fila do Painel da Cooperativa; aqui é só consulta.
 */
const CoopColetas = () => {
  const [coletas, setColetas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscar = async () => {
      try {
        const dados = await requisitar(rotas.minhasColetas());
        /* Só o que já foi recolhido: o que ainda está a caminho fica na fila
           do painel. Da mais recente para a mais antiga. */
        const recolhidas = (Array.isArray(dados) ? dados : [])
          .filter((coleta) => APARENCIA_DA_ETAPA[coleta.status])
          .reverse();
        setColetas(recolhidas);
      } catch (erro) {
        console.error("Erro ao buscar o histórico da cooperativa:", erro);
      } finally {
        setCarregando(false);
      }
    };

    buscar();
  }, []);

  return (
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
          {(carregando || coletas.length === 0) && (
            <tr>
              <td className={`${CELULA} text-center`} colSpan={COLUNAS.length}>
                {carregando ? "Carregando..." : "Nenhuma coleta recolhida ainda."}
              </td>
            </tr>
          )}

          {coletas.map((coleta) => {
            const { rotulo, Icone, cor } = APARENCIA_DA_ETAPA[coleta.status];

            return (
              <tr key={coleta.id} className="hover:bg-[#f9fafb]">
                {/* data-rotulo: o nome da coluna no cartão do celular */}
                <td className={CELULA} data-rotulo="Recolhida em">
                  {formatarData(coleta.etapas?.coletadaEm)}
                </td>
                <td className={CELULA} data-rotulo="Equipamento">
                  #{coleta.id} · {coleta.tipoResiduo}
                </td>
                <td className={CELULA} data-rotulo="Peso">
                  {coleta.pesoKg ? `${coleta.pesoKg.toLocaleString("pt-BR")} kg` : "—"}
                </td>
                <td className={CELULA} data-rotulo="Status">
                  <div className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${cor}`}>
                    <Icone size={16} />
                    <span>{rotulo}</span>
                  </div>
                </td>
                <td className={CELULA} data-rotulo="Destino">
                  {coleta.destino ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CoopColetas;
