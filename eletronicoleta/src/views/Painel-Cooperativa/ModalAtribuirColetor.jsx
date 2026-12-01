import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import { BOTAO_NOVO, CORES_DA_ETIQUETA, ETIQUETA } from "./estilos";

const ModalAtribuirColetor = ({
  coleta,
  coletores,
  carregandoColetores,
  atribuindo,
  onConfirmar,
  onCancelar,
  onIrParaColetores,
}) => {
  const [selecionadoId, setSelecionadoId] = useState(coleta?.coletorId ?? null);

  useEffect(() => {
    const rolagemOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const aoTeclar = (evento) => {
      if (evento.key === "Escape" && !atribuindo) onCancelar();
    };
    window.addEventListener("keydown", aoTeclar);

    return () => {
      document.body.style.overflow = rolagemOriginal;
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [atribuindo, onCancelar]);

  if (!coleta) return null;

  const coletorEscolhido =
    coletores.find((item) => item.id === selecionadoId) ?? null;

  const coletoresOrdenados = [...coletores].sort((a, b) => {
    if (a.qtdEmRota !== b.qtdEmRota) return a.qtdEmRota - b.qtdEmRota;
    return a.nome.localeCompare(b.nome, "pt-BR");
  });

  return ReactDOM.createPortal(
    <div
      onClick={() => {
        if (!atribuindo) onCancelar();
      }}
      role="presentation"
      className="fixed inset-0 z-[9999] flex animate-surgir-fundo items-center justify-center
                 bg-black/55 p-4 backdrop-blur-[4px]"
    >
      <div
        onClick={(evento) => evento.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal-atribuir"
        className="flex max-h-[90vh] w-full max-w-[540px] animate-surgir-modal flex-col
                   overflow-hidden rounded-2xl bg-white text-left shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-3 border-b border-[#e5e7eb] bg-eco-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-eco-600 text-white">
              <i className="fas fa-user-check" aria-hidden="true"></i>
            </span>
            <div>
              <h3
                id="titulo-modal-atribuir"
                className="m-0 text-base font-extrabold text-carvao-900"
              >
                Atribuir coletor à coleta #{coleta.id}
              </h3>
              <p className="m-0 text-xs text-[#6b7280]">
                {coleta.tipoEquipamento} · {coleta.quantidade} item(ns) · Porte{" "}
                {coleta.porte}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={atribuindo}
            onClick={onCancelar}
            aria-label="Fechar janela"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full
                       border-0 bg-white text-[#6b7280] transition-colors hover:bg-[#fee2e2]
                       hover:text-[#dc2626] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>
        </div>

        {/* Lista de coletores */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {carregandoColetores ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#6b7280]">
              <i className="fas fa-spinner fa-spin text-eco-600" aria-hidden="true"></i>
              Carregando coletores da equipe...
            </div>
          ) : coletoresOrdenados.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d1d5db] bg-[#f9fafb] p-6 text-center">
              <i
                className="fas fa-users mb-2 text-2xl text-[#9ca3af]"
                aria-hidden="true"
              ></i>
              <p className="m-0 text-sm font-semibold text-carvao-800">
                Nenhum coletor cadastrado na sua equipe.
              </p>
              <p className="m-0 mt-1 text-xs text-[#6b7280]">
                Cadastre um coletor na seção Coletores antes de atribuir uma coleta.
              </p>
              <button
                type="button"
                onClick={onIrParaColetores}
                className={`${BOTAO_NOVO} mt-4`}
              >
                <i className="fas fa-users" aria-hidden="true"></i>
                Ir para Coletores
              </button>
            </div>
          ) : (
            <>
              <p className="m-0 mb-3 text-xs font-semibold uppercase tracking-[0.5px] text-[#6b7280]">
                Selecione o coletor para esta coleta:
              </p>

              <div className="flex flex-col gap-2.5">
                {coletoresOrdenados.map((coletor) => {
                  const selecionado = selecionadoId === coletor.id;
                  const emRota = coletor.qtdEmRota > 0;

                  return (
                    <button
                      key={coletor.id}
                      type="button"
                      disabled={atribuindo}
                      onClick={() => setSelecionadoId(coletor.id)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl
                                  border-2 p-3.5 text-left transition-all duration-200
                                  disabled:cursor-not-allowed disabled:opacity-60
                                  ${
                                    selecionado
                                      ? "border-eco-600 bg-eco-50 shadow-[0_0_0_3px_rgba(67,142,68,0.12)]"
                                      : "border-[#e5e7eb] bg-white hover:border-eco-300 hover:bg-[#f9fafb]"
                                  }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm
                                      ${
                                        selecionado
                                          ? "bg-eco-600 text-white"
                                          : "bg-[#f3f4f6] text-[#6b7280]"
                                      }`}
                        >
                          <i
                            className={`fas ${selecionado ? "fa-check" : "fa-user"}`}
                            aria-hidden="true"
                          ></i>
                        </span>

                        <div className="min-w-0">
                          <p className="m-0 truncate text-sm font-bold text-carvao-900">
                            {coletor.nome}
                          </p>
                          <p className="m-0 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#6b7280]">
                            <span className="inline-flex items-center gap-1">
                              <i className="fas fa-truck text-[11px] text-eco-600" aria-hidden="true"></i>
                              {coletor.placaVeiculo || "Sem placa"}
                            </span>
                            {coletor.email && (
                              <span className="truncate">{coletor.email}</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`${ETIQUETA} shrink-0 whitespace-nowrap ${
                          emRota ? CORES_DA_ETIQUETA.ambar : CORES_DA_ETIQUETA.verde
                        }`}
                      >
                        {emRota
                          ? `Em Rota (${coletor.qtdEmRota})`
                          : "Disponível"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Rodapé com ações */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#e5e7eb] bg-[#f9fafb] px-5 py-3.5">
          <button
            type="button"
            disabled={atribuindo}
            onClick={onCancelar}
            className="cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-4 py-2.5
                       text-xs font-bold uppercase tracking-[0.5px] text-[#4b5563]
                       transition-colors hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>

          {coletoresOrdenados.length > 0 && (
            <button
              type="button"
              disabled={!coletorEscolhido || atribuindo}
              onClick={() => onConfirmar(coletorEscolhido)}
              className={`${BOTAO_NOVO} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {atribuindo ? (
                <>
                  <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                  Atribuindo...
                </>
              ) : (
                <>
                  <i className="fas fa-check" aria-hidden="true"></i>
                  Confirmar atribuição
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ModalAtribuirColetor;