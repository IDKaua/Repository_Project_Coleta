import React from "react";

/* Aparência dos campos, compartilhada entre input e seletor para que os dois
   fiquem idênticos quando aparecem lado a lado numa mesma linha. */
const CLASSES_CONTROLE =
  "w-full rounded-lg border px-3 py-[9px] text-sm text-[#374151] outline-none " +
  "transition-[border-color] duration-200";

const CLASSES_NORMAL = "border-[#d1d5db] bg-white focus:border-eco-600";

const CLASSES_COM_ERRO = "border-[#e53e3e] bg-[#fff5f5]";

/**
 * Campo de formulário padrão da aplicação: rótulo, controle e mensagem de erro.
 *
 * Renderiza um seletor quando recebe `opcoes`, e um campo de texto caso
 * contrário — assim a mesma marcação atende os dois casos e as telas não
 * precisam reproduzir o HTML na mão (era o que acontecia no painel da
 * cooperativa e no formulário de endereço).
 *
 * @param {string}   label     Texto do rótulo.
 * @param {string}   name      Nome do campo, usado no `onChange`.
 * @param {string}   type      Tipo do input (padrão "text"). Ignorado com `opcoes`.
 * @param {boolean}  required  Acrescenta " *" ao rótulo e marca o campo.
 * @param {string}   value     Valor atual.
 * @param {Function} onChange  Chamada a cada alteração.
 * @param {string}   erro      Mensagem de erro; pinta o campo de vermelho.
 * @param {string[]} opcoes    Lista de opções — presente, vira um seletor.
 * @param {string}   vazio     Texto da opção vazia do seletor.
 * @param {string}   className Classes extras no contêiner (ex.: proporção flex).
 * @param {object}   resto     Demais atributos repassados ao controle
 *                             (placeholder, maxLength, etc.).
 */
const Campo = ({
  label,
  name,
  type = "text",
  required = false,
  value,
  onChange,
  erro,
  opcoes,
  vazio = "--",
  className = "",
  ...resto
}) => {
  const classesDoControle = `${CLASSES_CONTROLE} ${
    erro ? CLASSES_COM_ERRO : CLASSES_NORMAL
  }`;

  return (
    <div className={`mb-3 flex flex-1 flex-col gap-1 ${className}`}>
      <label
        htmlFor={name}
        className="text-xs font-semibold uppercase tracking-[0.4px] text-[#6b7280]"
      >
        {label}
        {required && " *"}
      </label>

      {opcoes ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className={classesDoControle}
          {...resto}
        >
          <option value="">{vazio}</option>
          {opcoes.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className={classesDoControle}
          {...resto}
        />
      )}

      {erro && (
        <span className="mt-1 block pl-1 text-[11px] text-[#e53e3e]">{erro}</span>
      )}
    </div>
  );
};

export default Campo;
