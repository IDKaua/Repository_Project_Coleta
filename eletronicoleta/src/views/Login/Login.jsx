import React, { useState } from "react";
import "./login.css";
import { Link, useNavigate, useLocation } from "react-router-dom";

const Login = () => {
  const [identificador, setIdentificador] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState(""); // "documento" | "senha" | "geral"
  const [errorCode, setErrorCode] = useState("");
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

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
    } else {
      value = value.substring(0, 14);
      value = value.replace(/^(\d{2})(\d)/, "$1.$2");
      value = value.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
      value = value.replace(/\.(\d{3})(\d)/, ".$1/$2");
      value = value.replace(/(\d{4})(\d)/, "$1-$2");
    }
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
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-logo">
          <span className="icon-leaf">🌿</span>
          <h2>EcoTech</h2>
          <p>Sistema de Resíduos Eletrônicos</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label htmlFor="identificador">
              {isColetorLogin ? "CPF" : "CPF ou CNPJ"}
            </label>
            <input
              type="text"
              id="identificador"
              placeholder={
                isColetorLogin ? "Digite seu CPF" : "Digite seu CPF ou CNPJ"
              }
              value={identificador}
              onChange={handleIdentificadorChange}
              required
              maxLength={isColetorLogin ? "14" : "18"}
              style={
                errorField === "documento"
                  ? { border: "1.5px solid #ef4444" }
                  : undefined
              }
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

          {!isColetorLogin && (
            <div className="input-group">
              <label htmlFor="password">Senha</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    limparErro("senha");
                  }}
                  required
                  style={
                    errorField === "senha"
                      ? { border: "1.5px solid #ef4444" }
                      : undefined
                  }
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i
                    className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                  ></i>
                </button>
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
            </div>
          )}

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
          <span>
            Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;