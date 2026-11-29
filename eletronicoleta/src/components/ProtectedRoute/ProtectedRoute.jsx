<<<<<<< HEAD
import React, { useEffect, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";
=======
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
import Swal from "sweetalert2";
import { lerUsuarioLogado } from "../../services/autenticacao";

<<<<<<< HEAD
const getUsuarioSeguro = () => {
  try {
    const user = localStorage.getItem("usuarioLogado");
    if (user && user !== "undefined" && user !== "null") {
      return JSON.parse(user);
    }
  } catch {
    return null;
  }
  return null;
};

const ProtectedRoute = ({ element, requiredUserType = null }) => {
  const navigate = useNavigate();
  const alertaExibidoRef = useRef(false);

  const usuarioLogado = getUsuarioSeguro();
  const tipoInvalido =
    Boolean(requiredUserType) &&
    Boolean(usuarioLogado) &&
    usuarioLogado.tipoUsuario !== requiredUserType;

  useEffect(() => {
    if (!tipoInvalido || alertaExibidoRef.current) return;
    alertaExibidoRef.current = true;
=======
/**
 * Envolve uma rota que não deve ser aberta por qualquer visitante.
 *
 * Três situações possíveis:
 *   1. Ninguém logado          -> manda para a tela de login
 *   2. Logado com perfil errado -> explica o motivo e leva para a home
 *   3. Perfil correto           -> mostra a tela normalmente
 *
 * IMPORTANTE: esta verificação é apenas de interface — ela evita que o usuário
 * caia numa tela que não faz sentido para o perfil dele. Não é segurança: os
 * dados vêm da API, e é lá que o acesso precisa ser barrado de verdade.
 *
 * @param {JSX.Element} element          Tela a ser exibida se o acesso for permitido.
 * @param {string|null} requiredUserType Perfil exigido ("MORADOR", "COOPERATIVA"
 *                                       ou "COLETOR"). Nulo libera para todos.
 */
const ProtectedRoute = ({ element, requiredUserType = null }) => {
  const usuarioLogado = lerUsuarioLogado();

  // Controla o redirecionamento após o aviso de acesso negado. Começa falso
  // para que o alerta apareça antes de a navegação acontecer.
  const [redirecionarParaHome, setRedirecionarParaHome] = useState(false);

  const perfilIncorreto =
    requiredUserType &&
    usuarioLogado &&
    usuarioLogado.tipoUsuario !== requiredUserType;

  /**
   * Mostra o aviso de acesso restrito e, ao ser fechado, devolve o usuário
   * para a página inicial.
   *
   * O redirecionamento é feito pelo React Router (componente Navigate, abaixo)
   * em vez de window.location.href: assim a aplicação não recarrega do zero,
   * preservando a navegação em memória e o estado já carregado.
   */
  useEffect(() => {
    if (!perfilIncorreto) return;
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

    Swal.fire({
      icon: "warning",
      title: "Acesso Restrito",
      text: `Esta página é apenas para usuários do tipo ${requiredUserType}. Você está logado como ${usuarioLogado.tipoUsuario}.`,
      confirmButtonText: "Entendi",
<<<<<<< HEAD
      timer: 2500,
      timerProgressBar: true,
    }).then(() => {
      navigate("/home", { replace: true });
    });
  }, [tipoInvalido, requiredUserType, usuarioLogado?.tipoUsuario, navigate]);

  if (!usuarioLogado && requiredUserType) {
    return <Navigate to="/login" replace />;
  }

  if (tipoInvalido) {
    return null;
  }

=======
      timer: 2000,
      timerProgressBar: true,
    }).then(() => setRedirecionarParaHome(true));
  }, [perfilIncorreto, requiredUserType, usuarioLogado]);

  // Situação 1: rota protegida e ninguém logado.
  if (!usuarioLogado && requiredUserType) {
    return <Navigate to="/login" replace />;
  }

  // Situação 2: logado, mas com o perfil errado.
  if (perfilIncorreto) {
    return redirecionarParaHome ? <Navigate to="/home" replace /> : null;
  }

  // Situação 3: acesso liberado.
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
  return element;
};

export default ProtectedRoute;