import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL, requisitar } from "../../services/api";

const TAMANHO_MINIMO_DA_SENHA = 6;

const CLASSES_CAMPO =
  "w-full rounded-lg border border-[#e0e0e0] bg-[#fcfcfc] p-[14px] text-[15px] text-[#333] " +
  "caret-[#333] placeholder:text-[#9ca3af] transition-all duration-300 outline-none focus:border-eco-800";

const CLASSES_ROTULO = "mb-2 block font-semibold text-[#333]";

const EsqueciSenha = () => {
  const navigate = useNavigate();

  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleDocumentoChange = (evento) => {
    let valor = evento.target.value.replace(/\D/g, "");

    if (valor.length <= 11) {
      valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
      valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
      valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
      valor = valor.substring(0, 14);
      valor = valor.replace(/^(\d{2})(\d)/, "$1.$2");
      valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
      valor = valor.replace(/\.(\d{3})(\d)/, ".$1/$2");
      valor = valor.replace(/(\d{4})(\d)/, "$1-$2");
    }

    setDocumento(valor);
  };

  const handleSubmit = async (evento) => {
    evento.preventDefault();

    if (novaSenha.length < TAMANHO_MINIMO_DA_SENHA) {
      setErro(`A nova senha deve ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres.`);
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setErro("");
    setCarregando(true);

    try {
      await requisitar(`${API_URL}/api/usuarios/redefinir-senha`, {
        metodo: "POST",
        corpo: { documento, email, novaSenha },
        autenticando: true,
      });

      alert("Senha redefinida com sucesso! Agora você pode entrar.");
      navigate("/login");
    } catch (falha) {
      console.error("Erro ao redefinir senha:", falha);
      setErro(falha.message || "Não foi possível redefinir a senha.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-eco-200 px-5 pb-10 pt-[100px]">
      <div className="w-full max-w-[400px] rounded-xl bg-white p-10 text-center shadow-[0_10px_25px_rgba(0,0,0,0.2)]">
        <div>
          <i className="fas fa-leaf text-[40px] text-eco-700" aria-hidden="true"></i>
          <h2 className="mb-[5px] mt-2.5 text-[28px] text-eco-800">Recuperar Senha</h2>
          <p className="mb-[30px] text-sm text-[#666]">
            Confirme seus dados para definir uma nova senha
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4 text-left">
            <label htmlFor="documento" className={CLASSES_ROTULO}>
              CPF ou CNPJ
            </label>
            <input
              type="text"
              id="documento"
              placeholder="Digite seu CPF ou CNPJ"
              value={documento}
              onChange={handleDocumentoChange}
              required
              maxLength={18}
              className={CLASSES_CAMPO}
            />
          </div>

          <div className="mb-4 text-left">
            <label htmlFor="email" className={CLASSES_ROTULO}>
              E-mail cadastrado
            </label>
            <input
              type="email"
              id="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          <div className="mb-4 text-left">
            <label htmlFor="novaSenha" className={CLASSES_ROTULO}>
              Nova Senha
            </label>
            <input
              type="password"
              id="novaSenha"
              placeholder={`Mínimo ${TAMANHO_MINIMO_DA_SENHA} caracteres`}
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          <div className="mb-5 text-left">
            <label htmlFor="confirmarSenha" className={CLASSES_ROTULO}>
              Confirmar Nova Senha
            </label>
            <input
              type="password"
              id="confirmarSenha"
              placeholder="Repita a nova senha"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          {erro && (
            <span className="mb-3 block text-xs text-[#ff4d4d]">{erro}</span>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full cursor-pointer rounded-md border-0 bg-eco-800 p-[14px]
                       text-base font-bold text-white transition-colors duration-300
                       hover:bg-eco-850 disabled:cursor-wait disabled:opacity-60"
          >
            {carregando ? "Salvando..." : "Redefinir Senha"}
          </button>
        </form>

        <div className="mt-[25px] text-sm">
          <Link to="/login" className="text-[#33cf48] no-underline hover:underline">
            Voltar para o Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EsqueciSenha;