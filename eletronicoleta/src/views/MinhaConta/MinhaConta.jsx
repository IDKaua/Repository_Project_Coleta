import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import pontosService from "../../services/pontosService";
import { EVENTOS, lerUsuarioLogado, notificar } from "../../services/autenticacao";
import MenuLateral from "../../components/MenuLateral/MenuLateral";

import MeuPerfil from "./MeuPerfil";
import MeusEnderecos from "./Meusenderecos";
import HistoricoColetas from "./HistoricoColeta";
import MeusCupons from "./MeusCupons";

<<<<<<< HEAD
const menuItems = [
  { key: "perfil", label: "Meu Perfil", icon: "fas fa-user" },
  { key: "enderecos", label: "Meus Endereços", icon: "fas fa-map-marker-alt" },
  { key: "historico", label: "Histórico de Coletas", icon: "fas fa-table" },
  { key: "solicitar", label: "Solicitar Coleta", icon: "fas fa-plus" },
=======
/**
 * Itens do menu lateral.
 * "Solicitar Coleta" não é um painel: leva para outra rota, por isso tem `rota`.
 */
const ITENS_DO_MENU = [
  { chave: "perfil", rotulo: "Meu Perfil", icone: "fas fa-user" },
  { chave: "enderecos", rotulo: "Meus Endereços", icone: "fas fa-map-marker-alt" },
  { chave: "historico", rotulo: "Histórico de Coletas", icone: "fas fa-table" },
  { chave: "cupons", rotulo: "Meus Cupons", icone: "fas fa-ticket-alt" },
  // O mapa dos pontos de entrega: antes só se chegava nele digitando a URL
  {
    chave: "pontos",
    rotulo: "Pontos de Entrega",
    icone: "fas fa-map-location-dot",
    rota: "/mapa-cooperativa",
  },
  {
    chave: "solicitar",
    rotulo: "Solicitar Coleta",
    icone: "fas fa-plus",
    rota: "/solicitar-coleta",
  },
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
];

/** De quanto em quanto tempo a tela procura coletas recém-concluídas. */
const INTERVALO_DA_CONFERENCIA_MS = 15_000;

/**
 * Área logada do morador.
 *
 * Divide a tela entre um menu lateral fixo e o painel correspondente à aba
 * escolhida. Enquanto está aberta, confere periodicamente se o usuário ganhou
 * pontos novos, para avisar.
 */
const MinhaConta = () => {
  const navigate = useNavigate();
  // A Loja abre direto em "Meus Cupons" mandando { aba: "cupons" }
  const location = useLocation();
  const [abaAtiva, setAbaAtiva] = useState(location.state?.aba ?? "perfil");

  const usuarioLogado = lerUsuarioLogado();
  const idDoUsuario = usuarioLogado?.id;

  /**
   * Avisa dos pontos ganhos desde a última conferência.
   *
   * Quem credita é o back-end, ao finalizar a coleta. Aqui a tela só procura
   * lançamentos novos no extrato para mostrar o aviso e atualizar o saldo.
   */
  useEffect(() => {
    if (!idDoUsuario) return;

    const conferirPontosNovos = async () => {
      try {
        const { lancamentos } = await pontosService.buscar();
        const novos = pontosService.separarNovos(lancamentos ?? []);

<<<<<<< HEAD
        const coletas = await response.json();

        const coletasParaPontuar = coletas.filter(
          (c) =>
            c.status === "COLETADO" &&
            c.morador?.id === usuarioLogado.id &&
            !pontosService.jaFoiPontuada(c.id)
        );

        coletasParaPontuar.forEach((coleta) => {
          const pontosGanhos = pontosService.creditarPontos(coleta);
          if (pontosGanhos > 0) {
            toast.success(
              `♻️ Coleta #${coleta.id} concluída! Você ganhou +${pontosGanhos} pontos`,
              { icon: "🌟" }
            );
          }
=======
        novos.forEach((lancamento) => {
          toast.success(
            `♻️ Coleta #${lancamento.coletaId} concluída! Você ganhou +${lancamento.pontos} pontos`,
            { icon: "🌟" }
          );
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
        });

        if (novos.length > 0) notificar(EVENTOS.PONTOS_ATUALIZADOS);
      } catch (erro) {
        console.error("Erro ao conferir os pontos:", erro);
      }
    };

<<<<<<< HEAD
    verificarColetasFinalizadas();
    const interval = setInterval(verificarColetasFinalizadas, 15000);
=======
    conferirPontosNovos();

    const intervalo = setInterval(conferirPontosNovos, INTERVALO_DA_CONFERENCIA_MS);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

    return () => clearInterval(intervalo);
  }, [idDoUsuario]);

<<<<<<< HEAD
  const renderContent = () => {
    switch (activeTab) {
=======
  /** Painel correspondente à aba selecionada no menu lateral. */
  const renderizarPainel = () => {
    switch (abaAtiva) {
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      case "perfil":
        return <MeuPerfil />;
      case "enderecos":
        return <MeusEnderecos />;
      case "historico":
        return <HistoricoColetas />;
<<<<<<< HEAD
=======
      case "cupons":
        return <MeusCupons />;
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      default:
        return null;
    }
  };

  /** Um item do menu: ou troca a aba, ou navega para outra tela. */
  const aoClicarNoMenu = (item) => {
    if (item.rota) {
      navigate(item.rota);
      return;
    }
    setAbaAtiva(item.chave);
  };

  return (
<<<<<<< HEAD
    <div className="conta-wrapper">
      <div className="conta-layout">
        <aside className="conta-sidebar">
          <div className="sidebar-logo">
            <i className="fas fa-recycle sidebar-leaf"></i>
            <span className="sidebar-brand">EcoTech</span>
=======
    /* A fonte é declarada aqui porque a tela usava 'Segoe UI' explicitamente,
       e não a fonte global. A diferença de métrica entre as duas é pequena,
       mas suficiente para "Histórico de Coletas" quebrar em duas linhas no
       menu lateral. */
    <div
      className="flex min-h-screen flex-col bg-[#dcf2e3] pt-cabecalho text-carvao-900
                 font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]"
    >
      <div className="flex flex-1 flex-col items-stretch md:flex-row md:items-start">
        {/* Mesmo menu usado no painel da cooperativa */}
        <MenuLateral
          itens={ITENS_DO_MENU}
          ativo={abaAtiva}
          aoSelecionar={aoClicarNoMenu}
        />

        {/* ==================== PAINEL ==================== */}
        <div className="flex flex-1 flex-col items-center px-4 pb-[50px] pt-6 md:px-9 md:pt-8">
          <div className="mb-2.5 flex w-full max-w-[800px] items-center gap-2 text-[13px] text-[#6b7280]">
            <span
              onClick={() => navigate("/home")}
              className="cursor-pointer font-semibold text-eco-600 hover:opacity-75"
            >
              Início
            </span>
            <i className="fas fa-chevron-right text-[10px] text-[#d1d5db]"></i>
            <span>Minha Conta</span>
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
          </div>

          <h1 className="mb-6 w-full max-w-[800px] text-center text-[1.75rem] font-extrabold uppercase tracking-[3px] text-carvao-800">
            Minha Conta
          </h1>

<<<<<<< HEAD
          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <button
                key={item.key}
                className={`sidebar-item ${
                  activeTab === item.key ? "active" : ""
                }`}
                onClick={() => {
                  if (item.key === "solicitar") {
                    navigate("/solicitar-coleta");
                  } else {
                    setActiveTab(item.key);
                  }
                }}
              >
                <i className={item.icon}></i>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="conta-content">
          <div className="conta-breadcrumb">
            <span
              className="breadcrumb-link"
              onClick={() => navigate("/home")}
            >
              Início
            </span>
            <i className="fas fa-chevron-right breadcrumb-sep"></i>
            <span className="breadcrumb-current">Minha Conta</span>
          </div>

          <h1 className="conta-titulo">MINHA CONTA</h1>

          {renderContent()}
=======
          {renderizarPainel()}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
        </div>
      </div>
    </div>
  );
};

export default MinhaConta;
