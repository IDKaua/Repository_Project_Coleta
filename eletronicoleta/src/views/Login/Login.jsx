import React, { useState } from "react";
<<<<<<< HEAD
import "./login.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
=======
import { Link, useNavigate } from "react-router-dom";
import { requisitar, rotas } from "../../services/api";
import { rotaDoPainel, salvarUsuarioLogado } from "../../services/autenticacao";
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

/** Quantidade mínima de caracteres aceita na senha. */
const TAMANHO_MINIMO_DA_SENHA = 6;

/* Classes compartilhadas pelos campos do formulário. Ficam aqui fora para o
   JSX continuar legível e para que todos os campos fiquem idênticos. */
const CLASSES_CAMPO =
  "w-full rounded-lg border border-[#e0e0e0] bg-[#fcfcfc] p-[14px] text-[15px] " +
  "transition-all duration-300 outline-none focus:border-eco-800";

const CLASSES_ROTULO = "mb-2 block font-semibold text-[#333]";

/**
 * Tela de login do sistema.
 *
 * Atende dois fluxos diferentes, decididos pelo estado da navegação:
 *  - Padrão:  morador ou cooperativa entram com CPF/CNPJ + senha
 *  - Coletor: entra apenas com o CPF (o back-end não exige senha nesta rota)
 */
const Login = () => {
<<<<<<< HEAD
  const [identificador, setIdentificador] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState(""); // "documento" | "senha" | "geral"
  const [errorCode, setErrorCode] = useState("");
  const [carregando, setCarregando] = useState(false);

=======
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
  const navigate = useNavigate();

<<<<<<< HEAD
  const isColetorLogin = location.state?.type === "coletor";

  const limparErro = (campo) => {
    if (!campo || errorField === campo || errorField === "geral") {
      setError("");
      setErrorField("");
      setErrorCode("");
    }
  };

  const handleIdentificadorChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length <= 11) {
      value = value.replace(/(\d{3})(\d)/, "$1.$2");
      value = value.replace(/(\d{3})(\d)/, "$1.$2");
      value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
=======
  const [identificador, setIdentificador] = useState("");
  const [senha, setSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [erro, setErro] = useState("");

  /* O coletor entra como qualquer outro: CPF e a senha que ele mesmo escolheu
     ao se cadastrar. Antes existia um fluxo separado que pedia só o CPF — quem
     soubesse o número de alguém entrava no painel dele. */

  /**
   * Formata o que o usuário digita como CPF (000.000.000-00) ou como
   * CNPJ (00.000.000/0000-00), conforme a quantidade de dígitos informada.
   *
   * @param {Event} evento Evento de digitação do campo.
   */
  const handleIdentificadorChange = (evento) => {
    // Começa removendo tudo que não é número para reaplicar a máscara do zero.
    let valor = evento.target.value.replace(/\D/g, "");

    if (valor.length <= 11) {
      // Máscara de CPF: 000.000.000-00
      valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
      valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
      valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
    } else {
      // Máscara de CNPJ: 00.000.000/0000-00
      valor = valor.substring(0, 14);
      valor = valor.replace(/^(\d{2})(\d)/, "$1.$2");
      valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
      valor = valor.replace(/\.(\d{3})(\d)/, ".$1/$2");
      valor = valor.replace(/(\d{4})(\d)/, "$1-$2");
    }
<<<<<<< HEAD
    setIdentificador(value);
    limparErro("documento");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    limparErro();

    const apenasDigitos = identificador.replace(/\D/g, "");

    if (isColetorLogin && apenasDigitos.length !== 11) {
      setError("Digite um CPF válido com 11 dígitos.");
      setErrorField("documento");
      setErrorCode("DOCUMENTO_INVALIDO");
      return;
    }

    if (
      !isColetorLogin &&
      apenasDigitos.length !== 11 &&
      apenasDigitos.length !== 14
    ) {
      setError("Digite um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.");
      setErrorField("documento");
      setErrorCode("DOCUMENTO_INVALIDO");
      return;
    }

    if (!isColetorLogin && password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      setErrorField("senha");
      setErrorCode("SENHA_CURTA");
      return;
    }

    setCarregando(true);

    try {
      const endpoint = isColetorLogin
        ? "http://localhost:8080/api/usuarios/login-coletor"
        : "http://localhost:8080/api/usuarios/login";

      const documentoParaEnviar = isColetorLogin
        ? apenasDigitos
        : identificador;

      const bodyData = isColetorLogin
        ? { documento: documentoParaEnviar }
        : { documento: documentoParaEnviar, senha: password };

      const resposta = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyData),
      });

      if (resposta.ok) {
        const dadosDoUsuario = await resposta.json();

        localStorage.setItem("usuarioLogado", JSON.stringify(dadosDoUsuario));
        window.dispatchEvent(new Event("usuarioAtualizado"));

        alert(`Bem-vindo, ${dadosDoUsuario.nome}!`);

        if (dadosDoUsuario.tipoUsuario === "COOPERATIVA") {
          navigate("/painel-cooperativa");
        } else if (dadosDoUsuario.tipoUsuario === "COLETOR") {
          navigate("/coletor");
        } else {
          navigate("/minha-conta");
        }
      } else {
        const texto = await resposta.text();
        let mensagemErro = "CPF/CNPJ ou senha incorretos.";
        let campoErro = "geral";
        let codigoErro = "";

        try {
          const erroJson = JSON.parse(texto);
          mensagemErro = erroJson.mensagem || mensagemErro;
          campoErro = erroJson.campo || campoErro;
          codigoErro = erroJson.codigo || "";
        } catch {
          if (texto) mensagemErro = texto;
          if (resposta.status === 404) {
            campoErro = "documento";
            codigoErro = "DOCUMENTO_NAO_CADASTRADO";
          } else if (resposta.status === 401) {
            campoErro = "senha";
            codigoErro = "SENHA_INCORRETA";
          }
        }

        setError(mensagemErro);
        setErrorField(campoErro);
        setErrorCode(codigoErro);
      }
    } catch (err) {
      console.error("Erro no servidor:", err);
      setError(
        "Não foi possível conectar ao servidor. Verifique se ele está ligado."
      );
      setErrorField("geral");
    } finally {
      setCarregando(false);
=======

    setIdentificador(valor);
  };

  /**
   * Envia as credenciais para a API e, dando certo, abre a sessão.
   *
   * Após o login o usuário é levado ao painel do seu perfil — morador vai para
   * "Minha Conta", cooperativa para o painel de coletas e coletor para as
   * entregas dele.
   *
   * @param {Event} evento Envio do formulário.
   */
  const handleSubmit = async (evento) => {
    evento.preventDefault();

    if (senha.length < TAMANHO_MINIMO_DA_SENHA) {
      setErro(`A senha deve ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres.`);
      return;
    }

    setErro("");

    try {
      const documento = identificador;

      const usuario = await requisitar(rotas.login(), {
        metodo: "POST",
        corpo: { documento, senha },
        autenticando: true,
      });

      // Guarda a sessão e avisa o cabeçalho, que passa a mostrar o nome.
      salvarUsuarioLogado(usuario);

      // TODO: padronizar o retorno visual da aplicação. Hoje convivem três
      // formas de avisar o usuário (alert nativo, SweetAlert2 e react-toastify);
      // o alert abaixo foi mantido para não alterar o comportamento atual.
      alert(`Bem-vindo, ${usuario.nome}!`);

      navigate(rotaDoPainel(usuario));
    } catch (falha) {
      // A mensagem vem do próprio back-end: "CPF/CNPJ ou senha incorretos." ou
      // "Muitas tentativas. Tente novamente em 15 minutos.".
      // Se o servidor estiver desligado, o fetch falha antes e cai aqui também.
      console.error("Falha no login:", falha);
      setErro(falha.message || "CPF/CNPJ ou senha incorretos.");
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-fixed px-5 pb-10 pt-[100px]
                 bg-gradient-to-br from-menta-100 via-menta-200 to-menta-300"
    >
      <div className="w-full max-w-[400px] rounded-xl bg-white p-10 text-center shadow-[0_10px_25px_rgba(0,0,0,0.2)]">
        {/* Identidade visual da aplicação */}
        <div>
          <span className="text-[40px]">🌿</span>
          <h2 className="mb-[5px] mt-2.5 text-[28px] text-eco-800">EcoTech</h2>
          <p className="mb-[30px] text-sm text-[#666]">
            Sistema de Resíduos Eletrônicos
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Documento: CPF para pessoas, CNPJ para cooperativas */}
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
<<<<<<< HEAD
              maxLength={isColetorLogin ? "14" : "18"}
              style={
                errorField === "documento"
                  ? { border: "1.5px solid #ef4444" }
                  : undefined
              }
=======
              maxLength={18}
              className={CLASSES_CAMPO}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
            />
            {errorField === "documento" && error && (
              <span
                className="error-message"
                style={{
                  color: "#ef4444",
                  fontSize: "0.85rem",
                  marginTop: "6px",
                  display: "block",
                }}
              >
                {error}{" "}
                {errorCode === "DOCUMENTO_NAO_CADASTRADO" && !isColetorLogin && (
                  <Link
                    to="/cadastro"
                    style={{
                      color: "#16a34a",
                      fontWeight: "600",
                      textDecoration: "underline",
                    }}
                  >
                    Cadastre-se aqui
                  </Link>
                )}
              </span>
            )}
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
<<<<<<< HEAD
                    setPassword(e.target.value);
                    limparErro("senha");
                  }}
                  required
                  style={
                    errorField === "senha"
                      ? { border: "1.5px solid #ef4444" }
                      : undefined
                  }
=======
                    setSenha(e.target.value);
                    // Limpa o aviso assim que a senha atinge o tamanho mínimo.
                    if (e.target.value.length >= TAMANHO_MINIMO_DA_SENHA) {
                      setErro("");
                    }
                  }}
                  required
                  className={`${CLASSES_CAMPO} pr-[45px]`}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
                />

                {/* Botão do olhinho — alterna entre mostrar e esconder a senha */}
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
<<<<<<< HEAD
              </div>
              {errorField === "senha" && error && (
                <span
                  className="error-message"
                  style={{
                    color: "#ef4444",
                    fontSize: "0.85rem",
                    marginTop: "6px",
                    display: "block",
                  }}
                >
                  {error}{" "}
                  {errorCode === "SENHA_INCORRETA" && (
                    <Link
                      to="/forgot"
                      style={{
                        color: "#16a34a",
                        fontWeight: "600",
                        textDecoration: "underline",
                      }}
                    >
                      Recuperar senha
                    </Link>
                  )}
                </span>
              )}
=======
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
            </div>
          </div>

          {erro && (
            <span className="mt-[5px] block text-xs text-[#ff4d4d]">{erro}</span>
          )}

<<<<<<< HEAD
          {errorField === "geral" && error && (
            <span
              className="error-message"
              style={{
                color: "#ef4444",
                fontSize: "0.85rem",
                marginTop: "5px",
                display: "block",
              }}
            >
              {error}
            </span>
          )}

          <button type="submit" className="btn-login" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/forgot">Esqueceu a senha?</Link>
=======
          <button
            type="submit"
            className="w-full cursor-pointer rounded-md border-0 bg-eco-800 p-[14px]
                       text-base font-bold text-white transition-colors duration-300
                       hover:bg-eco-850"
          >
            Entrar
          </button>
        </form>

        <div className="mt-[25px] flex flex-col gap-2.5 text-sm">
          <a href="/forgot" className="text-[#33cf48] no-underline hover:underline">
            Esqueceu a senha?
          </a>
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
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