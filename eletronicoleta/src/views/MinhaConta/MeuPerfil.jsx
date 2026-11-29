import React, { useState, useRef, useEffect } from "react";
import pontosService from "../../services/pontosService";
import { requisitar, rotas, urlDaFotoDePerfil } from "../../services/api";
import { reduzirImagem } from "../../services/imagens";
import { EVENTOS, lerUsuarioLogado, salvarUsuarioLogado } from "../../services/autenticacao";
import { BOTAO_ACAO, CARTAO, TITULO_SECAO } from "./estilos";

/* --------------------------------------------------------------------------
   Formatações e validações
   --------------------------------------------------------------------------
   Ficam fora do componente por não dependerem de nada dele: recebem texto e
   devolvem texto. Assim não são recriadas a cada renderização.
   -------------------------------------------------------------------------- */

/** Aplica a máscara de telefone, aceitando fixo (10 dígitos) e celular (11). */
const formatarTelefone = (valor) => {
  if (!valor) return "";

  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  return numeros.length <= 10
    ? numeros.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim()
    : numeros.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
};

/** Aplica a máscara de CPF: 000.000.000-00. */
const formatarCPF = (valor) => {
  if (!valor) return "";

  return valor
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
};

/**
 * Valida um campo e devolve a mensagem de erro, ou string vazia se estiver ok.
 * @param {string} campo Nome do campo.
 * @param {string} valor Valor digitado.
 */
const validar = (campo, valor) => {
  switch (campo) {
    case "nome":
      if (!valor?.trim()) return "Nome é obrigatório.";
      if (valor.trim().length < 3) return "Nome muito curto.";
      if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(valor)) return "Nome não pode conter números.";
      return "";

    case "email":
      if (!valor?.trim()) return "Email é obrigatório.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return "Email inválido.";
      return "";

    // Obrigatório, como no cadastro: o back-end não aceita apagar o telefone
    case "telefone":
      if (!valor?.trim()) return "Telefone é obrigatório.";
      if (valor.replace(/\D/g, "").length < 10) {
        return "Telefone inválido (mín. 10 dígitos).";
      }
      return "";

    default:
      return "";
  }
};

/** Campos exibidos em "Dados Cadastrais". O CPF não é editável. */
const CAMPOS = [
  { chave: "nome", rotulo: "Nome:", icone: "fas fa-user", tipo: "text", exemplo: "Seu nome completo", editavel: true },
  { chave: "email", rotulo: "Email:", icone: "fas fa-envelope", tipo: "email", exemplo: "seu@email.com", editavel: true },
  { chave: "telefone", rotulo: "Telefone", icone: "fas fa-phone", tipo: "text", exemplo: "(00) 00000-0000", editavel: true },
  { chave: "cpf", rotulo: "CPF", icone: "fas fa-id-card", tipo: "text", exemplo: "000.000.000-00", editavel: false },
];

/** Campos que passam por validação ao salvar (o CPF fica de fora). */
const CAMPOS_VALIDAVEIS = ["nome", "email", "telefone"];

/**
 * Painel "Meu Perfil": foto, saldo de pontos e dados cadastrais.
 *
 * Cada campo começa bloqueado e é liberado pelo botão de lápis ao lado —
 * evita alteração acidental de dado cadastral.
 */
/**
 * Monta os valores iniciais do formulário a partir da sessão.
 *
 * É uma função separada, usada como valor inicial do estado, porque o dado
 * vem do localStorage de forma síncrona — não precisa de efeito. Fazer isso
 * num useEffect provocaria uma renderização extra a cada abertura da tela,
 * com o formulário aparecendo vazio por um instante.
 */
const montarFormularioInicial = () => {
  const usuario = lerUsuarioLogado();

  return {
    nome: usuario?.nome || "Nome não informado",
    email: usuario?.email || "email@naoinformado.com",
    telefone: formatarTelefone(usuario?.telefone || ""),
    cpf: formatarCPF(usuario?.documento || ""),
  };
};

const formatarTelefone = (valor) => {
  if (!valor) return "";
  const nums = valor.replace(/\D/g, "").slice(0, 11);
  if (nums.length <= 10)
    return nums.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim();
  return nums.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
};

const formatarCPF = (valor) => {
  if (!valor) return "";
  const nums = valor.replace(/\D/g, "").slice(0, 11);
  return nums
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
};

const validar = (campo, valor) => {
  switch (campo) {
    case "nome":
      if (!valor || !valor.trim()) return "Nome é obrigatório.";
      if (valor.trim().length < 3) return "Nome muito curto.";
      if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(valor))
        return "Nome não pode conter números.";
      return "";
    case "email":
      if (!valor || !valor.trim()) return "Email é obrigatório.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return "Email inválido.";
      return "";
    case "telefone":
      if (valor && valor.replace(/\D/g, "").length < 10)
        return "Telefone inválido (mín. 10 dígitos).";
      return "";
    default:
      return "";
  }
};

const MeuPerfil = () => {
  const referenciaDoArquivo = useRef(null);

  const [foto, setFoto] = useState(() => urlDaFotoDePerfil(lerUsuarioLogado()));
  const [mostrarExtrato, setMostrarExtrato] = useState(false);
<<<<<<< HEAD
  const [saldo, setSaldo] = useState(pontosService.getPontos());
  const [extrato, setExtrato] = useState(pontosService.getExtrato());

  const [form, setForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    cpf: "",
  });

  const [editando, setEditando] = useState({
    nome: false,
    email: false,
    telefone: false,
  });
=======
  const [saldo, setSaldo] = useState(0);
  const [extrato, setExtrato] = useState([]);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

  const [form, setForm] = useState(montarFormularioInicial);
  const [editando, setEditando] = useState({ nome: false, email: false, telefone: false });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

<<<<<<< HEAD
  useEffect(() => {
    const usuarioLogadoString = localStorage.getItem("usuarioLogado");

    if (usuarioLogadoString) {
      const usuarioObj = JSON.parse(usuarioLogadoString);
      if (usuarioObj.foto) setFoto(usuarioObj.foto);
      setForm({
        nome: usuarioObj.nome || "Nome não informado",
        email: usuarioObj.email || "email@naoinformado.com",
        telefone: formatarTelefone(usuarioObj.telefone || ""),
        cpf: formatarCPF(usuarioObj.documento || ""),
      });
    }

    const atualizarDados = () => {
      setSaldo(pontosService.getPontos());
      setExtrato(pontosService.getExtrato());
    };

    window.addEventListener("pontosAtualizados", atualizarDados);
    window.addEventListener("storage", atualizarDados);

    return () => {
      window.removeEventListener("pontosAtualizados", atualizarDados);
      window.removeEventListener("storage", atualizarDados);
    };
  }, []);

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setFoto(url);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      const usuarioLogadoString = localStorage.getItem("usuarioLogado");
      if (usuarioLogadoString) {
        const usuarioObj = JSON.parse(usuarioLogadoString);
        usuarioObj.foto = base64String;
        localStorage.setItem("usuarioLogado", JSON.stringify(usuarioObj));
        window.dispatchEvent(new Event("usuarioAtualizado"));
=======
  /**
   * Busca o saldo ao abrir e de novo sempre que a tela mãe descobre pontos
   * novos (ela confere o extrato de tempos em tempos).
   */
  useEffect(() => {
    const atualizarPontos = async () => {
      try {
        const { saldo, lancamentos } = await pontosService.buscar();
        setSaldo(saldo ?? 0);
        setExtrato(lancamentos ?? []);
      } catch (erro) {
        console.error("Erro ao buscar os pontos:", erro);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      }
    };

<<<<<<< HEAD
  const handleChange = (e) => {
    const { name, value } = e.target;
    let novoValor = value;
    if (name === "telefone") novoValor = formatarTelefone(value);
    if (name === "nome")
      novoValor = value.replace(/[^a-zA-ZÀ-ÿ\s]/g, "").slice(0, 80);
    if (name === "email") novoValor = value.slice(0, 100);
    setForm((prev) => ({ ...prev, [name]: novoValor }));
    setErros((prev) => ({ ...prev, [name]: validar(name, novoValor) }));
=======
    atualizarPontos();
    window.addEventListener(EVENTOS.PONTOS_ATUALIZADOS, atualizarPontos);

    return () => window.removeEventListener(EVENTOS.PONTOS_ATUALIZADOS, atualizarPontos);
  }, []);

  /**
   * Troca a foto de perfil, gravando no servidor.
   *
   * A imagem aparece na hora por uma URL temporária. Se o envio falhar, a
   * foto anterior volta. Antes a imagem ficava só no navegador, em base64:
   * sumia ao trocar de computador.
   *
   * @param {Event} evento Seleção de arquivo.
   */
  const handleFotoChange = async (evento) => {
    const arquivo = evento.target.files[0];
    evento.target.value = ""; // Escolher o mesmo arquivo de novo dispara o evento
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

      /* A sessão passa a ter a fotoVersao nova, e o cabeçalho troca a foto. O
         `foto` antigo, em base64, sai: era o jeito anterior de guardar. */
      const { foto: _base64Antigo, ...sessao } = { ...lerUsuarioLogado(), ...atualizado };
      salvarUsuarioLogado(sessao);
      setFoto(urlDaFotoDePerfil(sessao));
    } catch (falha) {
      setFoto(fotoAnterior);
      alert(falha.message || "Não foi possível trocar a foto.");
    }
  };

  /** Atualiza um campo, aplicando máscara e validando enquanto o usuário digita. */
  const handleChange = (evento) => {
    const { name, value } = evento.target;

    let novoValor = value;
    if (name === "telefone") novoValor = formatarTelefone(value);
    if (name === "nome") novoValor = value.replace(/[^a-zA-ZÀ-ÿ\s]/g, "").slice(0, 80);
    if (name === "email") novoValor = value.slice(0, 100);

    setForm((anterior) => ({ ...anterior, [name]: novoValor }));
    setErros((anterior) => ({ ...anterior, [name]: validar(name, novoValor) }));
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
  };

  /**
   * Alterna entre editar e confirmar um campo.
   * Ao confirmar, só fecha a edição se o valor estiver válido.
   */
  const alternarEdicao = (campo) => {
    if (editando[campo]) {
      const erro = validar(campo, form[campo]);
      setErros((anterior) => ({ ...anterior, [campo]: erro }));
      if (erro) return;
    }

    setEditando((anterior) => ({ ...anterior, [campo]: !anterior[campo] }));
  };

  /** Valida tudo, grava na API e encerra o modo de edição. */
  const handleSalvar = async () => {
    const novosErros = {};
<<<<<<< HEAD
    ["nome", "email", "telefone"].forEach((c) => {
      novosErros[c] = validar(c, form[c]);
=======
    CAMPOS_VALIDAVEIS.forEach((campo) => {
      novosErros[campo] = validar(campo, form[campo]);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
    });

    setErros(novosErros);

    if (Object.values(novosErros).some(Boolean)) {
      alert("Corrija os erros antes de salvar.");
      return;
    }

<<<<<<< HEAD
    const usuarioLogadoString = localStorage.getItem("usuarioLogado");
    if (usuarioLogadoString) {
      const usuarioObj = JSON.parse(usuarioLogadoString);
      usuarioObj.nome = form.nome;
      usuarioObj.email = form.email;
      usuarioObj.telefone = form.telefone;
      localStorage.setItem("usuarioLogado", JSON.stringify(usuarioObj));
      window.dispatchEvent(new Event("usuarioAtualizado"));
    }

    setEditando({ nome: false, email: false, telefone: false });
    alert("Alterações salvas com sucesso!");
  };

  const campos = [
    {
      key: "nome",
      label: "Nome:",
      icon: "fas fa-user",
      type: "text",
      placeholder: "Seu nome completo",
      editavel: true,
    },
    {
      key: "email",
      label: "Email:",
      icon: "fas fa-envelope",
      type: "email",
      placeholder: "seu@email.com",
      editavel: true,
    },
    {
      key: "telefone",
      label: "Telefone",
      icon: "fas fa-phone",
      type: "text",
      placeholder: "(00) 00000-0000",
      editavel: true,
    },
    {
      key: "cpf",
      label: "CPF",
      icon: "fas fa-id-card",
      type: "text",
      placeholder: "000.000.000-00",
      editavel: false,
    },
  ];

  return (
    <div className="conta-card dados-card">
      <div className="saldo-pill">
        <i className="fas fa-star"></i>
        <div>
          <span className="saldo-label">SALDO DE PONTOS</span>
          <span className="saldo-valor">
            {pontosService.formatarPontos(saldo)}
          </span>
        </div>
        <button
          className="btn-extrato"
          onClick={() => setMostrarExtrato(!mostrarExtrato)}
=======
    setSalvando(true);

    try {
      const atualizado = await requisitar(rotas.atualizarPerfil(), {
        metodo: "PUT",
        corpo: { nome: form.nome, email: form.email, telefone: form.telefone },
      });

      /* Atualiza a sessão guardada no navegador, para o cabeçalho mostrar o
         nome novo e a tela abrir já com os dados novos. O espalhamento mantém
         o que só existe ali, como a foto. */
      salvarUsuarioLogado({ ...lerUsuarioLogado(), ...atualizado });

      setForm((anterior) => ({
        ...anterior,
        nome: atualizado.nome,
        email: atualizado.email,
        telefone: formatarTelefone(atualizado.telefone),
      }));
      setEditando({ nome: false, email: false, telefone: false });

      alert("Alterações salvas com sucesso!");
    } catch (falha) {
      alert(falha.message || "Não foi possível salvar as alterações.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className={`relative ${CARTAO}`}>
      {/* ---------- Saldo de pontos ----------
          No desktop flutua no canto do cartão; no celular vira um bloco comum
          logo acima do conteúdo, para não cobrir a foto de perfil. */}
      <div
        className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#e5e7eb]
                   bg-[#f9fafb] px-[14px] py-2.5
                   md:absolute md:right-5 md:top-5 md:mb-0"
      >
        <i className="fas fa-star text-xl text-[#f59e0b]"></i>

        <div>
          <span className="block text-[9px] font-bold uppercase tracking-[1px] text-[#9ca3af]">
            Saldo de pontos
          </span>
          <span className="block text-base font-extrabold text-carvao-900">
            {pontosService.formatarPontos(saldo)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMostrarExtrato(!mostrarExtrato)}
          className="cursor-pointer whitespace-nowrap rounded-lg border border-[#d1d5db]
                     bg-white px-2.5 py-[5px] text-[11px] font-semibold text-[#374151]
                     transition-colors duration-200 hover:border-eco-600 hover:text-eco-600"
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
        >
          {mostrarExtrato ? "Fechar" : "Ver Extrato"}
        </button>
      </div>

<<<<<<< HEAD
=======
      {/* ---------- Extrato de pontos ---------- */}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      {mostrarExtrato && (
        /* Os 60px de cima só existem para o extrato não ficar embaixo do saldo,
           que no desktop flutua no canto. No celular o saldo já vem antes. */
        <div className="mb-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 md:mt-[60px]">
          <h4 className="m-0 mb-3 text-[13px] font-bold text-[#374151]">
            Extrato de Pontos
          </h4>

          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
<<<<<<< HEAD
                <th>Data</th>
                <th>Descrição</th>
                <th>Pontos</th>
=======
                {["Data", "Descrição", "Pontos"].map((titulo) => (
                  <th
                    key={titulo}
                    className="border-b border-[#e5e7eb] px-3 py-2 text-left text-[11px] font-bold uppercase text-[#6b7280]"
                  >
                    {titulo}
                  </th>
                ))}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
              </tr>
            </thead>

            <tbody>
              {extrato.length > 0 ? (
                extrato.map((item) => (
                  <tr key={item.id} className="last:[&>td]:border-b-0">
                    <td className="border-b border-[#f3f4f6] px-3 py-[9px] text-[#374151]">
                      {pontosService.formatarData(item.criadoEm)}
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3 py-[9px] text-[#374151]">
                      {item.descricao}
                    </td>
                    {/* Coletas somam (verde); trocas na loja vêm negativas (vermelho) */}
                    <td
                      className={`border-b border-[#f3f4f6] px-3 py-[9px] font-bold
                                  ${item.pontos < 0 ? "text-[#dc2626]" : "text-eco-600"}`}
                    >
                      {item.pontos > 0 ? "+" : ""}
                      {pontosService.formatarPontos(item.pontos)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
<<<<<<< HEAD
                  <td
                    colSpan="3"
                    style={{ textAlign: "center", padding: "20px" }}
                  >
=======
                  <td colSpan="3" className="p-5 text-center">
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
                    Nenhum ponto acumulado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

<<<<<<< HEAD
      <div className="perfil-top">
        <div
          className="avatar-circle"
          onClick={() => fileInputRef.current.click()}
          style={{ cursor: "pointer" }}
        >
          {foto ? (
            <img
              src={foto}
              alt="Foto"
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
=======
      {/* ---------- Foto e identificação ---------- */}
      <div className="mb-1 flex flex-col items-center gap-2 pt-2.5 text-center">
        <div
          onClick={() => referenciaDoArquivo.current.click()}
          className="flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden
                     rounded-full border-2 border-[#ddd] bg-[#e8e8e8] text-[38px] text-[#555]"
        >
          {foto ? (
            <img src={foto} alt="Foto de perfil" className="h-full w-full rounded-full object-cover" />
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
          ) : (
            <i className="fas fa-user-circle"></i>
          )}
        </div>
<<<<<<< HEAD
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleFotoChange}
        />
        <button
          className="btn-alterar-foto"
          onClick={() => fileInputRef.current.click()}
=======

        <input
          type="file"
          accept="image/*"
          ref={referenciaDoArquivo}
          onChange={handleFotoChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => referenciaDoArquivo.current.click()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[20px]
                     border border-[#d1d5db] bg-transparent px-[14px] py-[5px]
                     text-xs font-semibold text-[#6b7280] no-underline transition-all duration-200
                     hover:border-eco-600 hover:bg-eco-50 hover:text-eco-600"
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
        >
          <i className="fas fa-camera"></i> Alterar Foto
        </button>

        <h3 className="m-0 text-lg font-bold text-carvao-900">{form.nome}</h3>
        <p className="m-0 text-[13px] text-[#6b7280]">{form.email}</p>
      </div>

      <hr className="my-5 border-0 border-t border-[#e5e7eb]" />

<<<<<<< HEAD
      {campos.map(({ key, label, icon, type, placeholder, editavel }) => (
        <div className="campo-grupo" key={key}>
          <label>{label}</label>
          <div
            className={`input-icon-wrap ${
              editavel && editando[key] ? "editando" : ""
            }`}
          >
            <i className={icon}></i>
            <input
              type={type}
              name={key}
              value={form[key]}
              onChange={handleChange}
              placeholder={placeholder}
              readOnly={!editavel || !editando[key]}
              style={{
                cursor: editavel && editando[key] ? "text" : "not-allowed",
                background:
                  editavel && editando[key]
                    ? "#fff"
                    : !editavel
                    ? "#e5e7eb"
                    : "#f9fafb",
                color: !editavel ? "#6b7280" : "inherit",
              }}
            />

            {editavel && (
              <button
                type="button"
                className={`btn-lapiz ${editando[key] ? "ativo" : ""}`}
                onClick={() => toggleEditar(key)}
                title={editando[key] ? "Confirmar edição" : "Editar campo"}
              >
                <i
                  className={
                    editando[key] ? "fas fa-check" : "fas fa-pencil-alt"
                  }
                ></i>
              </button>
=======
      <h3 className={TITULO_SECAO}>Dados Cadastrais</h3>

      {/* ---------- Dados cadastrais ---------- */}
      {CAMPOS.map(({ chave, rotulo, icone, tipo, exemplo, editavel }) => {
        const emEdicao = editavel && editando[chave];

        return (
          <div className="mb-3.5" key={chave}>
            <label
              htmlFor={chave}
              className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
            >
              {rotulo}
            </label>

            <div
              className={`relative flex items-center rounded-lg border bg-[#f9fafb]
                          transition-colors duration-200 focus-within:border-eco-600 focus-within:bg-white
                          ${
                            emEdicao
                              ? "border-eco-600 shadow-[0_0_0_3px_rgba(67,142,68,0.12)]"
                              : "border-[#e0e0e0]"
                          }`}
            >
              <i className={`${icone} shrink-0 px-3 text-sm text-[#adb5bd]`}></i>

              <input
                id={chave}
                type={tipo}
                name={chave}
                value={form[chave]}
                onChange={handleChange}
                placeholder={exemplo}
                readOnly={!emEdicao}
                /* As três combinações de fundo e cursor indicam o estado do
                   campo: liberado, bloqueado e permanentemente somente-leitura
                   (o CPF), que fica visivelmente mais apagado. */
                className={`w-full border-0 py-[11px] pl-0 pr-10 text-sm outline-none
                            ${
                              emEdicao
                                ? "cursor-text bg-white text-[#374151]"
                                : editavel
                                ? "cursor-not-allowed bg-[#f9fafb] text-[#374151]"
                                : "cursor-not-allowed bg-[#e5e7eb] text-[#6b7280]"
                            }`}
              />

              {/* Só campos editáveis ganham o botão de lápis */}
              {editavel && (
                <button
                  type="button"
                  onClick={() => alternarEdicao(chave)}
                  title={emEdicao ? "Confirmar edição" : "Editar campo"}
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
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
            )}
          </div>
        );
      })}

<<<<<<< HEAD
      <button className="btn-salvar" onClick={handleSalvar}>
        Salvar Alterações
=======
      <button
        type="button"
        onClick={handleSalvar}
        disabled={salvando}
        className={`${BOTAO_ACAO} disabled:cursor-wait disabled:opacity-60`}
      >
        {salvando ? "Salvando..." : "Salvar Alterações"}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      </button>
    </div>
  );
};

export default MeuPerfil;
