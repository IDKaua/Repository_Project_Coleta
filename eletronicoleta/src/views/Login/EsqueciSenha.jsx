import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";

const EsqueciSenha = () => {
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  const handleDocumentoChange = (e) => {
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
    setDocumento(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (novaSenha.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setError("As senhas não coincidem.");
      return;
    }

    setCarregando(true);
    try {
      const resposta = await fetch(
        "http://localhost:8080/api/usuarios/redefinir-senha",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ documento, email, novaSenha }),
        }
      );

      const mensagem = await resposta.text();

      if (resposta.ok) {
        alert(mensagem || "Senha redefinida com sucesso!");
        navigate("/login");
      } else {
        setError(mensagem || "Não foi possível redefinir a senha.");
      }
    } catch (err) {
      console.error("Erro ao redefinir senha:", err);
      setError(
        "Não foi possível conectar ao servidor. Verifique se ele está ligado."
      );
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
          <p>Recuperação de Senha</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label htmlFor="documento">CPF ou CNPJ</label>
            <input
              type="text"
              id="documento"
              placeholder="Digite seu CPF ou CNPJ"
              value={documento}
              onChange={handleDocumentoChange}
              required
              maxLength="18"
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">E-mail cadastrado</label>
            <input
              type="email"
              id="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="novaSenha">Nova Senha</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="novaSenha"
                placeholder="Mínimo 6 caracteres"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required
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
          </div>

          <div className="input-group">
            <label htmlFor="confirmarSenha">Confirmar Nova Senha</label>
            <input
              type={showPassword ? "text" : "password"}
              id="confirmarSenha"
              placeholder="Repita a nova senha"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              required
            />
          </div>

          {error && (
            <span
              className="error-message"
              style={{ color: "red", marginTop: "5px", display: "block" }}
            >
              {error}
            </span>
          )}

          <button type="submit" className="btn-login" disabled={carregando}>
            {carregando ? "Salvando..." : "Redefinir Senha"}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/login">Voltar para o Login</Link>
          <span>
            Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default EsqueciSenha;