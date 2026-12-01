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

const ITENS_DO_MENU = [
  { chave: "perfil", rotulo: "Meu Perfil", icone: "fas fa-user" },
  { chave: "enderecos", rotulo: "Meus Endereços", icone: "fas fa-map-marker-alt" },
  { chave: "historico", rotulo: "Histórico de Coletas", icone: "fas fa-table" },
  { chave: "cupons", rotulo: "Meus Cupons", icone: "fas fa-ticket-alt" },
  {
    chave: "solicitar",
    rotulo: "Solicitar Coleta",
    icone: "fas fa-plus",
    rota: "/solicitar-coleta",
  },
];

const INTERVALO_DA_CONFERENCIA_MS = 15_000;

const MinhaConta = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [abaAtiva, setAbaAtiva] = useState(location.state?.aba ?? "perfil");

  const usuarioLogado = lerUsuarioLogado();
  const idDoUsuario = usuarioLogado?.id;

  useEffect(() => {
    if (!idDoUsuario) return;

    const conferirPontosNovos = async () => {
      try {
        const { lancamentos } = await pontosService.buscar();
        const novos = pontosService.separarNovos(lancamentos ?? []);

        novos.forEach((lancamento) => {
          toast.success(
            `Coleta #${lancamento.coletaId} concluída! Você ganhou +${lancamento.pontos} pontos`,
            { icon: <i className="fas fa-star text-white" aria-hidden="true" /> }
          );
        });

        if (novos.length > 0) notificar(EVENTOS.PONTOS_ATUALIZADOS);
      } catch (erro) {
        console.error("Erro ao conferir os pontos:", erro);
      }
    };

    conferirPontosNovos();
    const intervalo = setInterval(conferirPontosNovos, INTERVALO_DA_CONFERENCIA_MS);

    return () => clearInterval(intervalo);
  }, [idDoUsuario]);

  const renderizarPainel = () => {
    switch (abaAtiva) {
      case "perfil":
        return <MeuPerfil />;
      case "enderecos":
        return <MeusEnderecos />;
      case "historico":
        return <HistoricoColetas />;
      case "cupons":
        return <MeusCupons />;
      default:
        return null;
    }
  };

  const aoClicarNoMenu = (item) => {
    if (item.rota) {
      navigate(item.rota);
      return;
    }
    setAbaAtiva(item.chave);
  };

  return (
    <div
      className="flex min-h-screen flex-col bg-eco-200 pt-cabecalho text-carvao-900
                 font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]"
    >
      <div className="flex flex-1 flex-col items-stretch md:flex-row md:items-start">
        <MenuLateral
          itens={ITENS_DO_MENU}
          ativo={abaAtiva}
          aoSelecionar={aoClicarNoMenu}
        />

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
          </div>

          <h1 className="mb-6 w-full max-w-[800px] text-center text-[1.75rem] font-extrabold uppercase tracking-[3px] text-carvao-800">
            Minha Conta
          </h1>

          {renderizarPainel()}
        </div>
      </div>
    </div>
  );
};

export default MinhaConta;