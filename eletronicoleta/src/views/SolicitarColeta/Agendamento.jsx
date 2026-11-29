import React from "react";
import { hojeNoFormatoDoCampo } from "../../services/agendamento";
import { CAIXA_DO_ICONE, CAMPO_COM_ICONE, CARTAO_COLETA } from "./estilos";

/* Os campos de data e hora usam fonte do sistema de propósito: os seletores
   nativos do navegador desalinham com fontes de largura variável. */
const CAMPO_DE_TEMPO =
  "w-full flex-1 border-0 bg-transparent p-2 font-[Arial,sans-serif] text-[15px] text-[#333] outline-none";

/**
 * Cartão "Agendamento": data e hora desejadas para a coleta.
 *
 * @param {object}   formData     Dados atuais do formulário.
 * @param {Function} handleChange Tratador dos campos.
 */
const Agendamento = ({ formData, handleChange }) => (
  <section className={CARTAO_COLETA}>
    <div className="mb-4 flex items-center justify-between">
      <h3>Agendamento</h3>

      {/* Ícones decorativos que identificam a seção */}
      <div className="flex flex-row items-center gap-3">
        {["fa-calendar-alt", "fa-clock"].map((icone) => (
          <div
            key={icone}
            className="flex items-center justify-center rounded-lg bg-[#f3f4f6] p-2 text-[#4b5563]"
          >
            <i className={`fas ${icone}`}></i>
          </div>
        ))}
      </div>
    </div>

    {/* No celular data e hora ficam um embaixo do outro: lado a lado a data
        não cabia e aparecia cortada */}
    {/* A altura fixa (h-[42px]) é o que deixa a caixa do ícone, que usa h-full,
        ocupar a altura do campo também na coluna. Na linha ela herdava a
        altura esticada da própria linha. */}
    <div className="mb-3 mt-2.5 flex flex-col gap-0 sm:flex-row sm:gap-2.5 [&>div]:h-[42px]">
      <div className={`${CAMPO_COM_ICONE} w-full`}>
        <div className={CAIXA_DO_ICONE}>
          <i className="fas fa-calendar-alt"></i>
        </div>
        <input
          type="date"
          name="data"
          value={formData.data}
          onChange={handleChange}
          min={hojeNoFormatoDoCampo()}
          required
          aria-label="Data da coleta"
          className={CAMPO_DE_TEMPO}
        />
      </div>

      <div className={`${CAMPO_COM_ICONE} w-full`}>
        <div className={CAIXA_DO_ICONE}>
          <i className="fas fa-clock"></i>
        </div>
        <input
          type="time"
          name="hora"
          value={formData.hora}
          onChange={handleChange}
          required
          aria-label="Hora da coleta"
          className={CAMPO_DE_TEMPO}
        />
      </div>
    </div>
  </section>
);

export default Agendamento;
