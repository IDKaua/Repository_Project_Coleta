import React from "react";
import { CARTAO_COLETA, CAMPO_SIMPLES } from "./estilos";

/** Tipos de resíduo aceitos, com o emoji que aparece na lista. */
const TIPOS_DE_RESIDUO = [
  { valor: "Computadores", rotulo: "🖥️ Computadores" },
  { valor: "Celulares", rotulo: "📱 Celulares" },
  { valor: "Perifericos", rotulo: "⌨️ Periféricos" },
  { valor: "Eletrodomesticos", rotulo: "🎰 Eletrodomésticos" },
];

/** Opções de porte, com o ícone correspondente ao volume. */
const PORTES = [
  { nome: "Pequeno", icone: "fa-boxes" },
  { nome: "Médio", icone: "fa-archive" },
  { nome: "Grande", icone: "fa-briefcase" },
];

/** Quantidade mínima e máxima de itens por coleta (o back-end confere o mesmo). */
const QUANTIDADE_MINIMA = 1;
const QUANTIDADE_MAXIMA = 100;

/**
 * Cartão "Informações do Lixo": tipo de equipamento, quantidade e porte.
 *
 * @param {object}   formData    Dados atuais do formulário.
 * @param {Function} setFormData Atualiza o formulário (usado pelo contador e pelo porte).
 * @param {Function} handleChange Tratador padrão dos campos de texto e seleção.
 */
const InfoLixo = ({ formData, setFormData, handleChange }) => {
  /** Soma ou subtrai itens, sem sair dos limites. */
  const alterarQuantidade = (variacao) => {
    setFormData((anterior) => ({
      ...anterior,
      quantidade: Math.min(
        QUANTIDADE_MAXIMA,
        Math.max(QUANTIDADE_MINIMA, anterior.quantidade + variacao)
      ),
    }));
  };

  return (
    <section className={`flex h-full w-full flex-col ${CARTAO_COLETA}`}>
      <h3>Informações do Lixo</h3>

      {/* O tipo ocupa o dobro da largura da quantidade; `items-end` alinha os
          dois controles pela base, já que os rótulos têm alturas diferentes.
          No celular um embaixo do outro: lado a lado o tipo era cortado. */}
      <div className="mb-5 mt-6 flex flex-col gap-4 sm:mt-11 sm:flex-row sm:items-end">
        <div className="sm:flex-[2]">
          <label htmlFor="tipo_residuo">
            <i className="fas fa-desktop"></i> Tipo de Equipamento
          </label>
          <select
            id="tipo_residuo"
            name="tipo_residuo"
            value={formData.tipo_residuo}
            onChange={handleChange}
            className={CAMPO_SIMPLES}
          >
            {TIPOS_DE_RESIDUO.map((tipo) => (
              <option key={tipo.valor} value={tipo.valor}>
                {tipo.rotulo}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:min-w-[140px] sm:flex-1">
          <label>
            <i className="fas fa-cube"></i> Quantidade Aproximada
          </label>

          {/* Contador: os botões têm altura total da caixa, por isso o
              `overflow-hidden` no contêiner arredondado. */}
          <div className="flex h-[42px] items-center overflow-hidden rounded-lg border border-[#ddd] bg-[#f3f4f6]">
            <button
              type="button"
              onClick={() => alterarQuantidade(-1)}
              aria-label="Diminuir quantidade"
              className="h-full w-[35px] cursor-pointer border-0 bg-[#2ad12c] text-lg
                         text-[#374151] transition-colors duration-200 hover:bg-[#d1d5db]"
            >
              -
            </button>

            <input
              type="number"
              value={formData.quantidade}
              readOnly
              aria-label="Quantidade de itens"
              className="h-full w-full flex-1 border-0 bg-white text-center font-bold outline-none"
            />

            <button
              type="button"
              onClick={() => alterarQuantidade(1)}
              aria-label="Aumentar quantidade"
              className="h-full w-[35px] cursor-pointer border-0 bg-[#2ad12c] text-lg
                         text-[#374151] transition-colors duration-200 hover:bg-[#d1d5db]"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Porte da coleta: três opções lado a lado, só uma selecionada */}
      <div className="pt-6 md:pt-16">
        <h4>
          <i className="fas fa-suitcase"></i> Porte da Coleta
        </h4>

        <div className="mt-2.5 flex overflow-hidden rounded-[10px] border border-[#ddd] bg-[#e5e7eb]">
          {PORTES.map((porte) => {
            const selecionado = formData.porte === porte.nome;

            return (
              <button
                key={porte.nome}
                type="button"
                onClick={() =>
                  setFormData((anterior) => ({ ...anterior, porte: porte.nome }))
                }
                className={`flex flex-1 cursor-pointer flex-col items-center gap-[5px]
                            border-0 p-[15px] font-bold transition-all duration-300
                            ${
                              selecionado
                                ? "bg-[#3d8c3d] text-white"
                                : "bg-[#e5e7eb] text-[#4b5563] hover:bg-[#d1d5db]"
                            }`}
              >
                <i className={`fas ${porte.icone}`}></i>
                <span>{porte.nome}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default InfoLixo;
