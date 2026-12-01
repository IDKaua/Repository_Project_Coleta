import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Swal from "sweetalert2";
import { lerUsuarioLogado } from "../../services/autenticacao";

const ProtectedRoute = ({ element, requiredUserType = null }) => {
  const usuarioLogado = lerUsuarioLogado();
  const [redirecionarParaHome, setRedirecionarParaHome] = useState(false);

  const perfilIncorreto =
    requiredUserType &&
    usuarioLogado &&
    usuarioLogado.tipoUsuario !== requiredUserType;

  useEffect(() => {
    if (!perfilIncorreto) return;

    Swal.fire({
      icon: "warning",
      title: "Acesso Restrito",
      text: `Esta página é apenas para usuários do tipo ${requiredUserType}. Você está logado como ${usuarioLogado.tipoUsuario}.`,
      confirmButtonText: "Entendi",
      timer: 2000,
      timerProgressBar: true,
    }).then(() => setRedirecionarParaHome(true));
  }, [perfilIncorreto, requiredUserType, usuarioLogado]);

  if (!usuarioLogado && requiredUserType) {
    return <Navigate to="/login" replace />;
  }

  if (perfilIncorreto) {
    return redirecionarParaHome ? <Navigate to="/home" replace /> : null;
  }

  return element;
};

export default ProtectedRoute;