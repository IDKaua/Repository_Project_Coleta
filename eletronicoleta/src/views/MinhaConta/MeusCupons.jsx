import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import pontosService from "../../services/pontosService";
import { requisitar, rotas } from "../../services/api";
import { logoDoParceiro } from "../../constants/parceiros";
import { CARTAO, TITULO_SECAO } from "./estilos";

/**
 * Painel "Meus Cupons": os cupons que o morador trocou na loja, com o código
 * para mostrar no parceiro. Os vencidos continuam na lista, apagados, para a
 * pessoa saber o que já usou ou perdeu.
 */
const MeusCupons = () => {
  const [cupons, setCupons] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscar = async () => {
      try {
        const resposta = await requisitar(rotas.meusCupons());
        setCupons(Array.isArray(resposta) ? resposta : []);
      } catch (erro) {
        console.error("Erro ao buscar os cupons:", erro);
      } finally {
        setCarregando(false);
      }
    };

    buscar();
  }, []);

  /** Copia o código para a pessoa colar no app ou site do parceiro. */
  const copiar = async (codigo) => {
    try {
      await navigator.clipboard.writeText(codigo);
      toast.success("Código copiado!");
    } catch {
      toast.error("Não foi possível copiar. Selecione o código e copie à mão.");
    }
  };

  return (
    <div className={CARTAO}>
      <h2 className={TITULO_SECAO}>Meus Cupons</h2>

      {carregando ? (
        <p className="p-5 text-center">Carregando cupons...</p>
      ) : cupons.length === 0 ? (
        <div className="flex flex-col items-center gap-3 p-5 text-center">
          <p className="m-0 text-sm">Você ainda não trocou nenhum cupom.</p>
          <Link
            to="/loja"
            className="rounded-lg bg-eco-600 px-4 py-2 text-sm font-bold text-white no-underline hover:bg-eco-700"
          >
            Ir para a Loja
          </Link>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {cupons.map((cupom) => {
            const logo = logoDoParceiro(cupom.parceiro);

            return (
              <li
                key={cupom.id}
                className={`flex flex-col gap-3 rounded-xl border border-[#e5e7eb] p-4 sm:flex-row sm:items-center
                            ${cupom.vencido ? "bg-[#f9fafb] opacity-60" : "bg-white"}`}
              >
                {/* Logo do parceiro em miniatura */}
                <div
                  style={{ background: logo.fundo, color: logo.texto }}
                  className="flex h-14 w-full shrink-0 items-center justify-center rounded-lg border border-[#eef2ef]
                             px-2 text-sm font-extrabold sm:w-28"
                >
                  {logo.rotulo}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="m-0 font-bold text-carvao-900">{cupom.titulo}</p>
                  <p className="m-0 text-xs text-[#6b7280]">
                    {cupom.vencido ? "Venceu em " : "Vale até "}
                    {pontosService.formatarData(cupom.venceEm)} ·{" "}
                    {pontosService.formatarPontos(cupom.pontosGastos)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <code
                    className={`rounded-lg border-2 border-dashed px-3 py-1.5 text-sm font-extrabold tracking-[1px]
                                ${cupom.vencido ? "border-[#d1d5db] text-[#9ca3af] line-through" : "border-eco-600 text-eco-700"}`}
                  >
                    {cupom.codigo}
                  </code>

                  {!cupom.vencido && (
                    <button
                      type="button"
                      title="Copiar código"
                      onClick={() => copiar(cupom.codigo)}
                      className="cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-2.5 py-1.5 text-[#374151]
                                 transition-colors duration-200 hover:border-eco-600 hover:text-eco-600"
                    >
                      <i className="fas fa-copy"></i>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default MeusCupons;
