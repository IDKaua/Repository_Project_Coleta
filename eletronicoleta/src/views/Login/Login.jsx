import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { requisitar, rotas } from "../../services/api";
import { rotaDoPainel, salvarUsuarioLogado } from "../../services/autenticacao";

const TAMANHO_MINIMO_DA_SENHA = 6;

const CLASSES_CAMPO =
  "w-full rounded-lg border border-[#e0e0e0] bg-[#fcfcfc] p-[14px] text-[15px] text-[#333] " +
  "caret-[#333] placeholder:text-[#9ca3af] transition-all duration-300 outline-none focus:border-eco-800";

const CLASSES_ROTULO = "mb-2 block font-semibold text-[#333]";

const Login = () => {
  const navigate = useNavigate();

  const [identificador, setIdentificador] = useState("");
  const [senha, setSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleIdentificadorChange = (evento) => {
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

    setIdentificador(valor);
  };

  const handleSubmit = async (evento) => {
    evento.preventDefault();

    if (senha.length < TAMANHO_MINIMO_DA_SENHA) {
      setErro(`A senha deve ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres.`);
      return;
    }

    setErro("");
    setCarregando(true);

    try {
      const usuario = await requisitar(rotas.login(), {
        metodo: "POST",
        corpo: { documento: identificador, senha },
        autenticando: true,
      });

      salvarUsuarioLogado(usuario);
      alert(`Bem-vindo, ${usuario.nome}!`);
      navigate(rotaDoPainel(usuario));
    } catch (falha) {
      console.error("Falha no login:", falha);
      setErro(falha.message || "CPF/CNPJ ou senha incorretos.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-eco-200 px-5 pb-10 pt-[100px]">
      <div className="w-full max-w-[400px] rounded-xl bg-white p-10 text-center shadow-[0_10px_25px_rgba(0,0,0,0.2)]">
        <div>
          <i className="fas fa-leaf text-[40px] text-eco-700" aria-hidden="true"></i>
          <h2 className="mb-[5px] mt-2.5 text-[28px] text-eco-800">EcoTech</h2>
          <p className="mb-[30px] text-sm text-[#666]">
            Sistema de Resíduos Eletrônicos
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5 text-left">
            <label htmlFor="identificador" className={CLASSES_ROTULO}>
              CPF ou CNPJ
            </label>
            <input
              type="text"
              id="identificador"
              placeholder="Digite seu CPF ou CNPJ"
              value={identificador}
              onChange={handleIdentificadorChange}
              required
              maxLength={18}
              className={CLASSES_CAMPO}
            />
          </div>

          <div className="mb-5 text-left">
            <label htmlFor="senha" className={CLASSES_ROTULO}>
              Senha
            </label>

            <div className="relative flex w-full items-center">
              <input
                type={senhaVisivel ? "text" : "password"}
                id="senha"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => {
                  setSenha(e.target.value);
                  if (e.target.value.length >= TAMANHO_MINIMO_DA_SENHA) {
                    setErro("");
                  }
                }}
                required
                className={`${CLASSES_CAMPO} pr-[45px]`}
              />

              <button
                type="button"
                onClick={() => setSenhaVisivel(!senhaVisivel)}
                aria-label={senhaVisivel ? "Esconder senha" : "Mostrar senha"}
                className="absolute right-[15px] top-1/2 z-[1] flex -translate-y-1/2
                           cursor-pointer items-center justify-center border-0 bg-transparent
                           p-0 text-[1.1rem] text-[#666] hover:text-eco-800"
              >
                <i className={`fas ${senhaVisivel ? "fa-eye-slash" : "fa-eye"}`}></i>
              </button>
            </div>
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
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="mt-[25px] flex flex-col gap-2.5 text-sm">
          <Link to="/forgot" className="text-[#33cf48] no-underline hover:underline">
            Esqueceu a senha?
          </Link>
          <span>
            Não tem conta?{" "}
            <Link to="/cadastro" className="text-[#33cf48] no-underline hover:underline">
              Cadastre-se
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;