import React, { useState, useRef } from "react";
import { requisitar, rotas, urlDaFotoDePerfil } from "../../services/api";
import { reduzirImagem } from "../../services/imagens";
import { lerUsuarioLogado, salvarUsuarioLogado } from "../../services/autenticacao";
import { BOTAO_SALVAR, TITULO_SECAO } from "./estilos";

const formatarTelefone = (valor) => {
  if (!valor) return "";

  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  return numeros.length <= 10
    ? numeros.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim()
    : numeros.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
};

const formatarCNPJ = (valor) => {
  if (!valor) return "";

  return valor
    .replace(/\D/g, "")
    .slice(0, 14)
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
};

const LIMITE_DO_ENDERECO = 150;

const validar = (campo, valor) => {
  switch (campo) {
    case "telefone":
      if (!valor?.trim()) return "Telefone obrigatório.";
      if (valor.replace(/\D/g, "").length < 10) {
        return "Telefone inválido (mín. 10 dígitos).";
      }
      return "";

    case "endereco":
      if (!valor?.trim()) return "Endereço obrigatório.";
      if (valor.length > LIMITE_DO_ENDERECO) {
        return `Máx. ${LIMITE_DO_ENDERECO} caracteres.`;
      }
      return "";

    default:
      return "";
  }
};

const CAMPOS = [
  { chave: "telefone", rotulo: "Telefone:", exemplo: "(00) 00000-0000", editavel: true },
  { chave: "cnpj", rotulo: "CNPJ:", exemplo: "00.000.000/0000-00", editavel: false },
  { chave: "endereco", rotulo: "Endereço:", exemplo: "Rua, Número, Bairro, Cidade - UF", editavel: true },
];

const CAMPOS_EDITAVEIS = ["telefone", "endereco"];

const montarFormularioInicial = () => {
  const usuario = lerUsuarioLogado();

  return {
    nome: usuario?.nome || "Nome não informado",
    email: usuario?.email || "email@naoinformado.com",
    telefone: formatarTelefone(usuario?.telefone || ""),
    cnpj: formatarCNPJ(usuario?.documento || ""),
    endereco: usuario?.endereco || "",
  };
};

const CoopPerfil = () => {
  const referenciaDoArquivo = useRef(null);

  const [foto, setFoto] = useState(() => urlDaFotoDePerfil(lerUsuarioLogado()));
  const [form, setForm] = useState(montarFormularioInicial);
  const [editando, setEditando] = useState({ telefone: false, endereco: false });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  const handleFoto = async (evento) => {
    const arquivo = evento.target.files[0];
    evento.target.value = "";
    if (!arquivo) return;

    const fotoAnterior = foto;
    setFoto(URL.createObjectURL(arquivo));

    try {
      const envio = new FormData();
      envio.append("foto", await reduzirImagem(arquivo));

      const atualizado = await requisitar(rotas.fotoDePerfil(), {
        metodo: "PUT",
        corpo: envio,
      });

      const sessao = { ...lerUsuarioLogado(), ...atualizado };
      delete sessao.foto;
      salvarUsuarioLogado(sessao);
      setFoto(urlDaFotoDePerfil(sessao));
    } catch (falha) {
      setFoto(fotoAnterior);
      alert(falha.message || "Não foi possível trocar o logotipo.");
    }
  };

  const handleChange = (evento) => {
    const { name, value } = evento.target;

    let novoValor = value;
    if (name === "telefone") novoValor = formatarTelefone(value);
    if (name === "endereco") novoValor = value.slice(0, LIMITE_DO_ENDERECO);

    setForm((anterior) => ({ ...anterior, [name]: novoValor }));
    setErros((anterior) => ({ ...anterior, [name]: validar(name, novoValor) }));
  };

  const alternarEdicao = (campo) => {
    if (editando[campo]) {
      const erro = validar(campo, form[campo]);
      setErros((anterior) => ({ ...anterior, [campo]: erro }));
      if (erro) return;
    }

    setEditando((anterior) => ({ ...anterior, [campo]: !anterior[campo] }));
  };

  const handleSalvar = async () => {
    const novosErros = {};
    CAMPOS_EDITAVEIS.forEach((campo) => {
      novosErros[campo] = validar(campo, form[campo]);
    });

    setErros(novosErros);

    if (Object.values(novosErros).some(Boolean)) {
      alert("Corrija os erros antes de salvar.");
      return;
    }

    setSalvando(true);

    try {
      const atualizado = await requisitar(rotas.atualizarPerfil(), {
        metodo: "PUT",
        corpo: { telefone: form.telefone, endereco: form.endereco },
      });

      salvarUsuarioLogado({ ...lerUsuarioLogado(), ...atualizado });

      setForm((anterior) => ({
        ...anterior,
        telefone: formatarTelefone(atualizado.telefone),
        endereco: atualizado.endereco || "",
      }));
      setEditando({ telefone: false, endereco: false });

      alert("Alterações salvas com sucesso!");
    } catch (falha) {
      alert(falha.message || "Não foi possível salvar as alterações.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col items-center gap-2 pb-1">
        <div
          onClick={() => referenciaDoArquivo.current.click()}
          title="Clique para alterar a foto"
          className="flex h-[90px] w-[90px] cursor-pointer items-center justify-center
                     overflow-hidden rounded-full border-2 border-[#ddd] bg-[#f0f0f0]
                     text-[40px] transition-colors duration-200 hover:border-eco-600"
        >
          {foto ? (
            <img
              src={foto}
              alt="Logotipo da cooperativa"
              className="h-full w-full object-cover"
            />
          ) : (
            <span>🏢</span>
          )}
        </div>

        <input
          type="file"
          accept="image/*"
          ref={referenciaDoArquivo}
          onChange={handleFoto}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => referenciaDoArquivo.current.click()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[20px]
                     border border-[#d1d5db] bg-transparent px-[14px] py-[5px]
                     text-xs font-semibold text-[#6b7280] transition-all duration-200
                     hover:border-eco-600 hover:bg-eco-50 hover:text-eco-600"
        >
          <i className="fas fa-camera"></i> Alterar Foto
        </button>

        <h2 className="mt-1 text-center text-xl font-bold text-carvao-900">
          {form.nome}
        </h2>
        <p className="m-0 text-center text-[13px] text-[#6b7280]">{form.email}</p>
      </div>

      <hr className="my-5 border-0 border-t border-[#e5e7eb]" />

      <h3 className={TITULO_SECAO}>Dados Cadastrais</h3>

      {CAMPOS.map(({ chave, rotulo, exemplo, editavel }) => {
        const emEdicao = editavel && editando[chave];

        return (
          <div className="mb-4" key={chave}>
            <label
              htmlFor={chave}
              className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
            >
              {rotulo}
            </label>

            <div
              className={`flex items-center overflow-hidden rounded-lg border bg-[#f9fafb]
                          transition-[border-color,box-shadow] duration-200
                          ${
                            emEdicao
                              ? "border-eco-600 shadow-[0_0_0_3px_rgba(67,142,68,0.12)]"
                              : "border-[#e0e0e0]"
                          }`}
            >
              <input
                id={chave}
                type="text"
                name={chave}
                value={form[chave]}
                onChange={handleChange}
                placeholder={exemplo}
                readOnly={!emEdicao}
                className={`flex-1 border-0 px-3 py-[11px] text-sm outline-none
                            font-['Segoe_UI',Roboto,sans-serif]
                            ${
                              emEdicao
                                ? "cursor-text bg-white text-[#374151]"
                                : "cursor-not-allowed bg-[#e5e7eb]"
                            }
                            ${!editavel ? "text-[#6b7280]" : ""}`}
              />

              {editavel && (
                <button
                  type="button"
                  onClick={() => alternarEdicao(chave)}
                  title={emEdicao ? "Confirmar" : "Editar"}
                  className={`flex shrink-0 cursor-pointer items-center border-0 bg-transparent
                              px-3.5 transition-colors duration-200 hover:text-eco-600
                              ${emEdicao ? "text-sm text-eco-600" : "text-[13px] text-[#adb5bd]"}`}
                >
                  <i className={emEdicao ? "fas fa-check" : "fas fa-pencil-alt"}></i>
                </button>
              )}
            </div>

            {erros[chave] && (
              <span className="mt-1 block pl-1 text-[11px] text-[#e53e3e]">
                {erros[chave]}
              </span>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={handleSalvar}
        disabled={salvando}
        className={`${BOTAO_SALVAR} disabled:cursor-wait disabled:opacity-60`}
      >
        {salvando ? "Salvando..." : "Salvar Alterações"}
      </button>
    </div>
  );
};

export default CoopPerfil;