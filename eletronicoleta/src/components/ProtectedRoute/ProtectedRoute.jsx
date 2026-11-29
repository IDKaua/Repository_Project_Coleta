import React, { useEffect, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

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

    Swal.fire({
      icon: "warning",
      title: "Acesso Restrito",
      text: `Esta página é apenas para usuários do tipo ${requiredUserType}. Você está logado como ${usuarioLogado.tipoUsuario}.`,
      confirmButtonText: "Entendi",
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

  return element;
};

export default ProtectedRoute;