import React, { useState } from "react";
import Campo from "../../components/FormCampo/Formulario";
import {
  validarCampo,
  validarTudo,
  temErros,
  formatarTelefone,
} from "../../controllers/validacoesEnderecos";
import { SIGLAS_DAS_UFS } from "../../constants/estados";

/** Limites de digitação por campo, aplicados enquanto o usuário escreve. */
const LIMITE_DO_NUMERO = 10;
const LIMITE_DA_UF = 2;

/**
 * Formulário de cadastro e edição de endereço.
 *
 * Trabalha sobre uma cópia dos dados recebidos, então cancelar realmente
 * descarta as alterações. A validação roda a cada tecla e de novo ao salvar.
 *
 * @param {object}   dados      Endereço a editar, ou um endereço em branco.
 * @param {string}   titulo     Cabeçalho do formulário.
 * @param {Function} onSalvar   Recebe o endereço preenchido e válido.
 * @param {Function} onCancelar Fecha o formulário sem salvar.
 */
const FormEndereco = ({ dados, onSalvar, onCancelar, titulo }) => {
  const [form, setForm] = useState({ ...dados });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  /**
   * Atualiza um campo aplicando a restrição própria dele: telefone recebe
   * máscara, UF vira maiúscula com 2 letras, número tem tamanho limitado e
   * nome e cidade não aceitam dígitos.
   */
  const handleChange = (evento) => {
    const { name, value } = evento.target;

    let novoValor = value;
    if (name === "telefone") novoValor = formatarTelefone(value);
    else if (name === "uf") novoValor = value.toUpperCase().slice(0, LIMITE_DA_UF);
    else if (name === "numero") novoValor = value.slice(0, LIMITE_DO_NUMERO);
    else if (name === "nome" || name === "cidade") {
      novoValor = value.replace(/[0-9]/g, "");
    }

    setForm((anterior) => ({ ...anterior, [name]: novoValor }));
    setErros((anterior) => ({ ...anterior, [name]: validarCampo(name, novoValor) }));
  };

  /**
   * Revalida tudo e só entrega o endereço ao componente pai se estiver válido.
   * Enquanto o pai grava na API, o botão fica travado: dois cliques seguidos
   * cadastrariam o mesmo endereço duas vezes.
   */
  const handleSalvar = async () => {
    const errosEncontrados = validarTudo(form);
    setErros(errosEncontrados);

    if (temErros(errosEncontrados)) return;

    setSalvando(true);
    try {
      await onSalvar(form);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="my-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-5">
      <h4 className="m-0 mb-4 border-b border-[#e5e7eb] pb-2.5 text-sm font-bold text-[#374151]">
        {titulo}
      </h4>

      <Campo
        label="Tipo do Endereço"
        name="tipo"
        required
        value={form.tipo}
        onChange={handleChange}
        erro={erros.tipo}
      />

      <Campo
        label="Nome (opcional)"
        name="nome"
        value={form.nome}
        onChange={handleChange}
        erro={erros.nome}
      />

      {/* As proporções mantêm a rua bem mais larga que o número */}
      <div className="flex items-start gap-2.5">
        <Campo
          label="Rua"
          name="rua"
          required
          value={form.rua}
          onChange={handleChange}
          erro={erros.rua}
          className="flex-[3]"
        />
        <Campo
          label="Número"
          name="numero"
          required
          value={form.numero}
          onChange={handleChange}
          erro={erros.numero}
          className="flex-1"
        />
      </div>

      <div className="flex items-start gap-2.5">
        <Campo
          label="Bairro"
          name="bairro"
          required
          value={form.bairro}
          onChange={handleChange}
          erro={erros.bairro}
          className="flex-[2]"
        />
        <Campo
          label="Cidade"
          name="cidade"
          required
          value={form.cidade}
          onChange={handleChange}
          erro={erros.cidade}
          className="flex-[2]"
        />
        <Campo
          label="UF"
          name="uf"
          required
          value={form.uf}
          onChange={handleChange}
          erro={erros.uf}
          opcoes={SIGLAS_DAS_UFS}
          className="flex-1"
        />
      </div>

      <Campo
        label="Telefone (opcional)"
        name="telefone"
        value={form.telefone}
        onChange={handleChange}
        erro={erros.telefone}
      />

      <div className="mt-2 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancelar}
          className="cursor-pointer rounded-lg border border-[#d1d5db] bg-[#f3f4f6]
                     px-5 py-[9px] text-[13px] font-semibold text-[#374151]
                     transition-colors duration-200 hover:bg-[#e5e7eb]"
        >
          Cancelar
        </button>

        <button
          type="button"
          onClick={handleSalvar}
          disabled={salvando}
          className="cursor-pointer rounded-lg border-0 bg-eco-600 px-5 py-[9px]
                     text-[13px] font-bold text-white
                     transition-colors duration-200 hover:bg-[#3d8c3d]
                     disabled:cursor-wait disabled:opacity-60"
        >
          {salvando ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </div>
  );
};

export default FormEndereco;
