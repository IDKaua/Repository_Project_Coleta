import React from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { lerUsuarioLogado } from "../../services/autenticacao";

/**
 * Regras de acesso de cada tipo de cartão exibido na home.
 *
 * Antes, o componente repetia o mesmo bloco if/else três vezes — uma para cada
 * perfil — mudando só o destino e o texto. Concentrando as diferenças nesta
 * tabela, a lógica de navegação vira uma função só (ver `handleAccess`).
 *
 *  - destino:     para onde o usuário vai quando tem permissão
 *  - perfilExigido: tipo de usuário que pode entrar (null = liberado para todos)
 *  - nomeDoPainel:  como o painel é chamado na mensagem de acesso negado
 *  - estadoDaRota:  dados extras enviados à tela de login (o coletor tem um
 *                   formulário próprio, que pede só o CPF)
 */
const REGRAS_DE_ACESSO = {
  "USUÁRIO": {
    destino: "/solicitar-coleta",
    perfilExigido: null,
    nomeDoPainel: "a solicitação de coleta",
    estadoDaRota: undefined,
  },
  COOPERATIVA: {
    destino: "/painel-cooperativa",
    perfilExigido: "COOPERATIVA",
    nomeDoPainel: "o painel da cooperativa",
    estadoDaRota: undefined,
  },
  COLETOR: {
    destino: "/coletor",
    perfilExigido: "COLETOR",
    nomeDoPainel: "o painel do coletor",
    estadoDaRota: { type: "coletor" },
  },
};

/**
 * Cartão de acesso rápido exibido na seção "Serviços" da página inicial.
 *
 * @param {string}   tipo    Perfil do cartão: "USUÁRIO", "COOPERATIVA" ou "COLETOR".
 * @param {string}   icone   Nome do ícone do Font Awesome (ex.: "fa-truck").
 * @param {string}   desc    Texto curto descrevendo o serviço.
 * @param {Function} onClick Ação alternativa: se informada, substitui a
 *                           navegação padrão do cartão.
 */
const ServiceCard = ({ tipo, icone, desc, onClick }) => {
  const navigate = useNavigate();

  /**
   * Decide o que acontece ao clicar em ACESSAR, em três cenários:
   *   1. Usuário tem o perfil certo  -> vai direto para o painel
   *   2. Não está logado             -> vai para a tela de login
   *   3. Está logado com outro perfil -> avisa e oferece trocar de conta
   */
  const handleAccess = () => {
    // Uma ação personalizada vinda do componente pai tem prioridade sobre tudo.
    if (onClick) {
      onClick();
      return;
    }

    const regra = REGRAS_DE_ACESSO[tipo];
    if (!regra) return;

    const usuarioLogado = lerUsuarioLogado();

    // Cenário 1: cartão livre, ou o perfil do usuário é o esperado.
    if (!regra.perfilExigido || usuarioLogado?.tipoUsuario === regra.perfilExigido) {
      navigate(regra.destino);
      return;
    }

    // Cenário 2: ninguém logado — manda para o login.
    if (!usuarioLogado) {
      navigate("/login", { state: regra.estadoDaRota });
      return;
    }

    // Cenário 3: logado com o perfil errado — explica e oferece trocar de conta.
    Swal.fire({
      icon: "warning",
      title: "Acesso Restrito",
      text: `Você está logado como ${usuarioLogado.tipoUsuario.toLowerCase()}. Para acessar ${regra.nomeDoPainel}, faça login com a conta correta.`,
      confirmButtonText: "Fazer Login",
      showCancelButton: true,
    }).then((resultado) => {
      if (resultado.isConfirmed) {
        navigate("/login", { state: regra.estadoDaRota });
      }
    });
  };

  return (
    /* Cartão: sobe e ganha brilho verde ao passar o mouse.

       O fundo (#f8f8f8), o arredondamento (28px) e a sombra vinham de uma regra
       `.cards-grid > *` escrita no Home.css, que sobrescrevia o estilo próprio
       do cartão. Os valores foram trazidos para cá — é o que aparece na tela
       hoje — para o componente deixar de depender de quem o envolve. */
    <div
      className="rounded-[28px] border border-black/5 bg-[#f8f8f8] p-10 text-center
                 shadow-[0_10px_30px_rgba(0,0,0,0.08)]
                 transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)]
                 hover:-translate-y-3 hover:border-eco-400
                 hover:shadow-[0_20px_40px_rgba(34,197,94,0.15)]"
    >
      {/* Quadrado arredondado que emoldura o ícone */}
      <div className="mx-auto mb-[25px] flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-eco-400/10">
        <i className={`fas ${icone} text-[2.2rem] text-eco-400`}></i>
      </div>

      <h3 className="mb-3 font-extrabold tracking-[-0.5px] text-[#1a1a1a]">
        {tipo}
      </h3>

      <p className="mb-[30px] text-[0.95rem] leading-[1.5] text-[#666666]">
        {desc}
      </p>

      <button
        onClick={handleAccess}
        className="w-full cursor-pointer rounded-xl border-0 bg-eco-400 p-[14px]
                   font-extrabold uppercase tracking-[1px] text-white
                   transition-all duration-300
                   hover:scale-[1.02] hover:bg-[#16a34a]
                   hover:shadow-[0_5px_15px_rgba(34,197,94,0.3)]"
      >
        ACESSAR
      </button>
    </div>
  );
};

export default ServiceCard;
