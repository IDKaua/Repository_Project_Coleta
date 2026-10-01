import React, { useState, useRef, useEffect } from "react";
import pontosService from "../../services/pontosService";
import { EVENTOS, lerUsuarioLogado, notificar } from "../../services/autenticacao";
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

    case "telefone":
      if (valor && valor.replace(/\D/g, "").length < 10) {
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

const MeuPerfil = () => {
  const referenciaDoArquivo = useRef(null);

  const [foto, setFoto] = useState(() => lerUsuarioLogado()?.foto || null);
  const [mostrarExtrato, setMostrarExtrato] = useState(false);
  const [saldo, setSaldo] = useState(pontosService.getPontos());
  const [extrato, setExtrato] = useState(pontosService.getExtrato());

  const [form, setForm] = useState(montarFormularioInicial);
  const [editando, setEditando] = useState({ nome: false, email: false, telefone: false });
  const [erros, setErros] = useState({});

  /**
   * Fica de olho em mudanças no saldo de pontos — que pode ser creditado pela
   * tela mãe enquanto esta está aberta, ou por outra aba do navegador.
   */
  useEffect(() => {
    const atualizarPontos = () => {
      setSaldo(pontosService.getPontos());
      setExtrato(pontosService.getExtrato());
    };

    window.addEventListener("pontosAtualizados", atualizarPontos);
    window.addEventListener("storage", atualizarPontos);

    return () => {
      window.removeEventListener("pontosAtualizados", atualizarPontos);
      window.removeEventListener("storage", atualizarPontos);
    };
  }, []);

  /**
   * Troca a foto de perfil.
   *
   * A imagem é exibida na hora por uma URL temporária e, em paralelo,
   * convertida para base64 e guardada na sessão — é o que faz a foto
   * sobreviver ao recarregar a página e aparecer no cabeçalho.
   *
   * @param {Event} evento Seleção de arquivo.
   */
  const handleFotoChange = (evento) => {
    const arquivo = evento.target.files[0];
    if (!arquivo) return;

    setFoto(URL.createObjectURL(arquivo));

    const leitor = new FileReader();

    leitor.onloadend = () => {
      const usuario = lerUsuarioLogado();
      if (!usuario) return;

      usuario.foto = leitor.result;
      localStorage.setItem("usuarioLogado", JSON.stringify(usuario));
      notificar(EVENTOS.USUARIO_ATUALIZADO);
    };

    leitor.readAsDataURL(arquivo);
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

  /** Valida tudo e encerra o modo de edição. */
  const handleSalvar = () => {
    const novosErros = {};
    CAMPOS_VALIDAVEIS.forEach((campo) => {
      novosErros[campo] = validar(campo, form[campo]);
    });

    setErros(novosErros);

    if (Object.values(novosErros).some(Boolean)) {
      alert("Corrija os erros antes de salvar.");
      return;
    }

    setEditando({ nome: false, email: false, telefone: false });

    // TODO: os dados ainda não são enviados à API — o back-end não tem rota de
    // atualização de perfil. Hoje a alteração vale só enquanto a tela está aberta.
    alert("Alterações salvas com sucesso!");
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
        >
          {mostrarExtrato ? "Fechar" : "Ver Extrato"}
        </button>
      </div>

      {/* ---------- Extrato de pontos ---------- */}
      {mostrarExtrato && (
        <div className="mb-5 mt-[60px] rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
          <h4 className="m-0 mb-3 text-[13px] font-bold text-[#374151]">
            Extrato de Pontos
          </h4>

          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                {["Data", "Descrição", "Pontos"].map((titulo) => (
                  <th
                    key={titulo}
                    className="border-b border-[#e5e7eb] px-3 py-2 text-left text-[11px] font-bold uppercase text-[#6b7280]"
                  >
                    {titulo}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {extrato.length > 0 ? (
                extrato.map((item, indice) => (
                  <tr key={indice} className="last:[&>td]:border-b-0">
                    <td className="border-b border-[#f3f4f6] px-3 py-[9px] text-[#374151]">
                      {item.data}
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3 py-[9px] text-[#374151]">
                      {item.descricao}
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3 py-[9px] font-bold text-eco-600">
                      {item.pontos}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="p-5 text-center">
                    Nenhum ponto acumulado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------- Foto e identificação ---------- */}
      <div className="mb-1 flex flex-col items-center gap-2 pt-2.5 text-center">
        <div
          onClick={() => referenciaDoArquivo.current.click()}
          className="flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden
                     rounded-full border-2 border-[#ddd] bg-[#e8e8e8] text-[38px] text-[#555]"
        >
          {foto ? (
            <img src={foto} alt="Foto de perfil" className="h-full w-full rounded-full object-cover" />
          ) : (
            <i className="fas fa-user-circle"></i>
          )}
        </div>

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
        >
          <i className="fas fa-camera"></i> Alterar Foto
        </button>

        <h3 className="m-0 text-lg font-bold text-carvao-900">{form.nome}</h3>
        <p className="m-0 text-[13px] text-[#6b7280]">{form.email}</p>
      </div>

      <hr className="my-5 border-0 border-t border-[#e5e7eb]" />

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
            )}
          </div>
        );
      })}

      <button type="button" onClick={handleSalvar} className={BOTAO_ACAO}>
        Salvar Alterações
      </button>
    </div>
  );
};

export default MeuPerfil;
