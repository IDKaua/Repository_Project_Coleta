import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header/Header";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import SolicitarColeta from "./views/SolicitarColeta/SolicitarColeta";
import Home from "./views/Home/Home";
import Login from "./views/Login/Login";
import Cadastro from "./views/Login/Cadastro";
import EsqueciSenha from "./views/Login/EsqueciSenha";
import Rastreio from "./views/Rastreio/Rastreio";
import PainelCooperativa from "./views/Painel-Cooperativa/PainelCooperativa";
import ContaCooperativa from "./views/Conta-Cooperativa/ContaCooperativa";
import MapaCooperativa from "./views/Mapa-cooperativa/MapaCooperativa";
import MinhaConta from "./views/MinhaConta/MinhaConta";
import Coletor from "./views/Coletor/Coletor";
import ContaColetor from "./views/Conta-Coletor/ContaColetor";
import Loja from "./views/Loja/Loja";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        {/* Rotas públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
<<<<<<< HEAD
        <Route path="/forgot" element={<EsqueciSenha />} />
=======
        {/* Aberta a todos; trocar exige ser morador, e a própria tela trata */}
        <Route path="/loja" element={<Loja />} />
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

        {/* Rotas protegidas - Usuário/Morador */}
        <Route
          path="/solicitar-coleta"
          element={
            <ProtectedRoute
              element={<SolicitarColeta />}
              requiredUserType="MORADOR"
            />
          }
        />
        <Route
          path="/rastreio"
          element={
            <ProtectedRoute element={<Rastreio />} requiredUserType="MORADOR" />
          }
        />
        <Route
          path="/minha-conta"
          element={
            <ProtectedRoute
              element={<MinhaConta />}
              requiredUserType="MORADOR"
            />
          }
        />
        <Route
          path="/mapa-cooperativa"
          element={
            <ProtectedRoute
              element={<MapaCooperativa />}
              requiredUserType="MORADOR"
            />
          }
        />

        {/* Rotas protegidas - Cooperativa */}
        <Route
          path="/painel-cooperativa"
          element={
            <ProtectedRoute
              element={<PainelCooperativa />}
              requiredUserType="COOPERATIVA"
            />
          }
        />
        <Route
          path="/conta-cooperativa"
          element={
            <ProtectedRoute
              element={<ContaCooperativa />}
              requiredUserType="COOPERATIVA"
            />
          }
        />

        {/* Rotas protegidas - Coletor */}
        <Route
          path="/coletor"
          element={
            <ProtectedRoute element={<Coletor />} requiredUserType="COLETOR" />
          }
        />
<<<<<<< HEAD

        {/* Fallback para evitar telas vazias */}
        <Route path="*" element={<Navigate to="/home" replace />} />
=======
        <Route
          path="/conta-coletor"
          element={
            <ProtectedRoute element={<ContaColetor />} requiredUserType="COLETOR" />
          }
        />
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      </Routes>
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        theme="colored"
      />
    </Router>
  );
}

export default App;