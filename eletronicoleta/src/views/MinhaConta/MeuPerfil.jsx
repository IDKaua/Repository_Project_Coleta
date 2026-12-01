import React, { useState, useRef, useEffect } from "react";
import pontosService from "../../services/pontosService";
import { requisitar, rotas, urlDaFotoDePerfil } from "../../services/api";
import { reduzirImagem } from "../../services/imagens";
import { EVENTOS, lerUsuarioLogado, salvarUsuarioLogado } from "../../services/autenticacao";
import { BOTAO_ACAO, CARTAO, TITULO_SECAO } from "./estilos";

const formatarTelefone = (valor) => {
  if (!valor) return "";

  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  return numeros.length <= 10
    ? numeros.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim()
    : numeros.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
};

const formatarCPF = (valor) => {
  if (!valor) return "";

  return valor
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
};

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
      if (!valor?.trim()) return "Telefone é obrigatório.";
      if (valor.replace(/\D/g, "").length < 10) {
        return "Telefone inválido (mín. 10 dígitos).";
      }
      return "";

    default:
      return "";
  }
};

const CAMPOS = [
  { chave: "nome", rotulo: "Nome:", icone: "fas fa-user", tipo: "text", exemplo: "Seu nome completo", editavel: true },
  { chave: "email", rotulo: "Email:", icone: "fas fa-envelope", tipo: "email", exemplo: "seu@email.com", editavel: true },
  { chave: "telefone", rotulo: "Telefone", icone: "fas fa-phone", tipo: "text", exemplo: "(00) 00000-0000", editavel: true },
  { chave: "cpf", rotulo: "CPF", icone: "fas fa-id-card", tipo: "text", exemplo: "000.000.000-00", editavel: false },
];

const CAMPOS_VALIDAVEIS = ["nome", "email", "telefone"];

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

  const [foto, setFoto] = useState(() => urlDaFotoDePerfil(lerUsuarioLogado()));
  const [mostrarExtrato, setMostrarExtrato] = useState(false);
  const [saldo, setSaldo] = useState(0);
  const [extrato, setExtrato] = useState([]);

  const [form, setForm] = useState(montarFormularioInicial);
  const [editando, setEditando] = useState({ nome: false, email: false, telefone: false });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const atualizarPontos = async () => {
      try {
        const { saldo, lancamentos } = await pontosService.buscar();
        setSaldo(saldo ?? 0);
        setExtrato(lancamentos ?? []);
      } catch (erro) {
        console.error("Erro ao buscar os pontos:", erro);
      }
    };

    atualizarPontos();
    window.addEventListener(EVENTOS.PONTOS_ATUALIZADOS, atualizarPontos);

    return () => window.removeEventListener(EVENTOS.PONTOS_ATUALIZADOS, atualizarPontos);
  }, []);

  const handleFotoChange = async (evento) => {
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
      alert(falha.message || "Não foi possível trocar a foto.");
    }
  };

  const handleChange = (evento) => {
    const { name, value } = evento.target;

    let novoValor = value;
    if (name === "telefone") novoValor = formatarTelefone(value);
    if (name === "nome") novoValor = value.replace(/[^a-zA-ZÀ-ÿ\s]/g, "").slice(0, 80);
    if (name === "email") novoValor = value.slice(0, 100);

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
    CAMPOS_VALIDAVEIS.forEach((campo) => {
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
        corpo: { nome: form.nome, email: form.email, telefone: form.telefone },
      });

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
      {/* Saldo de pontos */}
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

      {/* Extrato de pontos */}
      {mostrarExtrato && (
        <div className="mb-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 md:mt-[60px]">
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
                extrato.map((item) => (
                  <tr key={item.id} className="last:[&>td]:border-b-0">
                    <td className="border-b border-[#f3f4f6] px-3 py-[9px] text-[#374151]">
                      {pontosService.formatarData(item.criadoEm)}
                    </td>
                    <td className="border-b border-[#f3f4f6] px-3 py-[9px] text-[#374151]">
                      {item.descricao}
                    </td>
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
                  <td colSpan="3" className="p-5 text-center">
                    Nenhum ponto acumulado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Foto e identificação */}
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
                className={`w-full border-0 py-[11px] pl-0 pr-10 text-sm outline-none
                            ${
                              emEdicao
                                ? "cursor-text bg-white text-[#374151]"
                                : editavel
                                ? "cursor-not-allowed bg-[#f9fafb] text-[#374151]"
                                : "cursor-not-allowed bg-[#e5e7eb] text-[#6b7280]"
                            }`}
              />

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

      <button
        type="button"
        onClick={handleSalvar}
        disabled={salvando}
        className={`${BOTAO_ACAO} disabled:cursor-wait disabled:opacity-60`}
      >
        {salvando ? "Salvando..." : "Salvar Alterações"}
      </button>
    </div>
  );
};

export default MeuPerfil;