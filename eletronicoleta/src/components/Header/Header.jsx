import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { requisitar, rotas, urlDaFotoDePerfil } from "../../services/api";
import {
  EVENTOS,
  encerrarSessao,
  lerUsuarioLogado,
  rotaDoPainel,
} from "../../services/autenticacao";

/** Itens fixos do menu principal (âncoras das seções da página inicial). */
const ITENS_DO_MENU = [
  { rotulo: "Início", ancora: "/home#home" },
  { rotulo: "Serviços", ancora: "/home#servicos" },
  { rotulo: "Parceiros", ancora: "/home#parceiros" },
  { rotulo: "Funções", ancora: "/home#funcoes" },
  { rotulo: "Campanha", ancora: "/home#campanha" },
  { rotulo: "Sobre Nós", ancora: "/home#sobre" },
];

/** De quanto em quanto tempo o menu confere se há coleta em andamento. */
const INTERVALO_DE_VERIFICACAO_MS = 10_000;

/** Por quanto tempo o atalho de rastreio fica escondido após uma conclusão. */
const TEMPO_OCULTANDO_RASTREIO_MS = 2 * 60 * 1000;

/** Chave que guarda até quando o atalho de rastreio deve ficar escondido. */
const CHAVE_RASTREIO_OCULTO = "rastreioOcultoUntil";

/* Classes repetidas entre os links do cabeçalho, extraídas para não poluir o
   JSX e garantir que todos os itens fiquem visualmente iguais. */
const CLASSES_LINK_MENU =
  "relative py-[5px] text-[0.95rem] font-medium text-white no-underline " +
  "transition-colors duration-300 hover:text-eco-400 " +
  "after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 " +
  "after:bg-eco-400 after:transition-[width] after:duration-300 after:content-[''] " +
  "hover:after:w-full";

const CLASSES_AREA_LOGIN =
  "flex items-center gap-2.5 rounded-[20px] px-[15px] py-2 text-white no-underline " +
  "transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10";

/**
 * Cabeçalho fixo exibido em todas as telas.
 *
 * Responsabilidades:
 *  - Mostrar o menu de navegação da página inicial
 *  - Refletir o estado da sessão (visitante, ou usuário logado com seu perfil)
 *  - Exibir o atalho de Rastreio enquanto o morador tem uma coleta em andamento
 */
const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [usuarioLogado, setUsuarioLogado] = useState(() => lerUsuarioLogado());
  const [temColetaAtiva, setTemColetaAtiva] = useState(false);

  /**
   * Verifica se o morador tem alguma coleta ainda não finalizada, para decidir
   * se o atalho "Rastreio" aparece no menu.
   *
   * Só faz sentido para o perfil MORADOR — cooperativa e coletor têm telas
   * próprias de acompanhamento.
   *
   * @param {object|null} usuario Usuário logado no momento da verificação.
   */
  const verificarColetasAtivas = async (usuario) => {
    if (!usuario || usuario.tipoUsuario !== "MORADOR") {
      setTemColetaAtiva(false);
      return;
    }

    // Logo após concluir uma coleta o atalho fica escondido por alguns minutos,
    // para o morador não ver o rastreio de uma entrega que já acabou.
    try {
      const ocultoAte = localStorage.getItem(CHAVE_RASTREIO_OCULTO);

      if (ocultoAte && Date.now() < Number(ocultoAte)) {
        setTemColetaAtiva(false);
        return;
      }
    } catch (erro) {
      console.error("Erro ao ler a marcação de rastreio oculto:", erro);
    }

    try {
      const coletas = await requisitar(rotas.minhasColetas());
      if (!Array.isArray(coletas)) return;

      const coletaAtiva = coletas.find(
        (coleta) => coleta.morador?.id === usuario.id && coleta.status !== "COLETADO"
      );

      setTemColetaAtiva(Boolean(coletaAtiva));
    } catch (erro) {
      console.error("Erro ao verificar coletas em andamento:", erro);
    }
  };

  /**
   * Liga o cabeçalho aos eventos da aplicação.
   *
   * São quatro gatilhos: login/logout, nova coleta, coleta concluída e
   * mudanças vindas de outra aba do navegador (evento "storage"). Além deles,
   * uma verificação periódica cobre o caso da cooperativa atribuir ou finalizar
   * uma coleta enquanto o morador está com a tela aberta.
   */
  useEffect(() => {
    const aoAtualizarUsuario = () => {
      const usuario = lerUsuarioLogado();
      setUsuarioLogado(usuario);
      verificarColetasAtivas(usuario);
    };

    const aoSolicitarColeta = () => {
      // Coleta nova: remove a marcação que escondia o atalho de rastreio.
      try {
        localStorage.removeItem(CHAVE_RASTREIO_OCULTO);
      } catch (erro) {
        console.error("Erro ao limpar a marcação de rastreio:", erro);
      }

      verificarColetasAtivas(lerUsuarioLogado());
    };

    const aoConcluirColeta = () => {
      try {
        localStorage.setItem(
          CHAVE_RASTREIO_OCULTO,
          String(Date.now() + TEMPO_OCULTANDO_RASTREIO_MS)
        );
      } catch (erro) {
        console.error("Erro ao salvar a marcação de rastreio:", erro);
      }

      setTemColetaAtiva(false);
      verificarColetasAtivas(lerUsuarioLogado());
    };

    window.addEventListener(EVENTOS.COLETA_SOLICITADA, aoSolicitarColeta);
    window.addEventListener(EVENTOS.COLETA_CONCLUIDA, aoConcluirColeta);
    window.addEventListener(EVENTOS.USUARIO_ATUALIZADO, aoAtualizarUsuario);
    window.addEventListener("storage", aoAtualizarUsuario);

    /* Primeira verificação, feita assim que o cabeçalho aparece na tela.
       O ESLint alerta que chamar setState direto dentro do efeito pode causar
       renderizações em cascata. Aqui isso é aceitável: acontece uma única vez,
       na montagem, e o dado depende de uma consulta à API — não há como derivá-lo
       do estado atual. Fica registrado como ponto a revisar quando esta lógica
       virar um hook próprio (useColetaAtiva). */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    verificarColetasAtivas(lerUsuarioLogado());

    const intervalo = setInterval(() => {
      const usuario = lerUsuarioLogado();

      if (usuario?.tipoUsuario === "MORADOR") {
        verificarColetasAtivas(usuario);
      }
    }, INTERVALO_DE_VERIFICACAO_MS);

    // Limpeza: sem isto os ouvintes e o timer continuariam rodando após o
    // componente sair da tela, causando vazamento de memória.
    return () => {
      window.removeEventListener(EVENTOS.COLETA_SOLICITADA, aoSolicitarColeta);
      window.removeEventListener(EVENTOS.COLETA_CONCLUIDA, aoConcluirColeta);
      window.removeEventListener(EVENTOS.USUARIO_ATUALIZADO, aoAtualizarUsuario);
      window.removeEventListener("storage", aoAtualizarUsuario);
      clearInterval(intervalo);
    };
  }, []);

  /** Painel correspondente ao perfil de quem está logado. */
  const linkDoPainel = rotaDoPainel(usuarioLogado);

  /* O coletor não tem tela de perfil separada: o painel dele já mostra os
     próprios dados, então o avatar aponta para o mesmo lugar. */
  const linkDoPerfil =
    usuarioLogado?.tipoUsuario === "COOPERATIVA"
      ? "/conta-cooperativa"
      : linkDoPainel;

  /**
   * Quem já está logado não precisa ver a página inicial nem o login:
   * ao cair nessas rotas, é levado direto para o painel do seu perfil.
   */
  useEffect(() => {
    const estaEmRotaDeEntrada =
      location.pathname === "/" || location.pathname === "/login";

    if (usuarioLogado && estaEmRotaDeEntrada) {
      navigate(linkDoPainel, { replace: true });
    }
  }, [usuarioLogado, location.pathname, navigate, linkDoPainel]);

  /**
   * Encerra a sessão e devolve o usuário para a página inicial.
   *
   * Pede ao back-end para apagar o cookie do token antes de limpar a tela.
   * Antes só o localStorage era apagado: a tela mostrava "deslogado", mas o
   * cookie continuava valendo, e quem usasse o navegador depois seguia
   * autenticado na API.
   */
  const handleLogout = async () => {
    try {
      await requisitar(rotas.logout(), { metodo: "POST" });
    } catch (falha) {
      // Sem resposta do servidor o cookie fica, mas a tela sai mesmo assim:
      // prender a pessoa logada seria pior. Ele vence sozinho em 8 horas.
      console.error("Não foi possível encerrar a sessão no servidor:", falha);
    }

    encerrarSessao();
    setUsuarioLogado(null);
    setTemColetaAtiva(false);
    navigate("/");
  };

  /** Primeiro nome do usuário, usado na saudação do cabeçalho. */
  const primeiroNome = usuarioLogado?.nome?.split(" ")[0] || "Usuário";

  return (
    <header
      /* O padding lateral de 5% vinha de uma regra `header { }` solta dentro
         de Home.css. Como o Vite junta todo o CSS num arquivo só, aquela regra
         valia em todas as telas, não apenas na inicial. Trazida para cá, o
         cabeçalho passa a ser dono do próprio espaçamento. */
      /* z-index 1100 e não 1000: o Leaflet coloca a barra de controles do mapa
         (os botões + e −) em z-index 1000, o mesmo valor que o cabeçalho tinha.
         Em caso de empate vence quem vem depois no HTML — e o mapa vem depois —,
         então os controles passavam por cima do cabeçalho ao rolar a página.
         Os modais usam 9999 e continuam acima de tudo. */
      className="fixed left-0 top-0 z-[1100] flex h-20 w-full items-center
                 justify-between border-b border-white/5 px-[5%]
                 bg-gradient-to-r from-eco-950/90 to-eco-900/90
                 backdrop-blur-[15px]"
    >
      <div className="mx-auto flex w-full max-w-full items-center justify-between">
        {/* Logotipo — volta para a página inicial */}
        <Link
          to="/"
          className="text-[1.2rem] font-bold tracking-[1px] text-white no-underline"
        >
          <div className="flex items-center gap-3">
            <i className="fas fa-recycle text-[1.5rem] text-eco-400"></i>
            <span>EcoTech</span>
          </div>
        </Link>

        <div className="-mr-[50px] ml-auto flex items-center gap-2.5">
          {/* Menu de âncoras da página inicial */}
          <nav>
            <ul className="m-0 flex list-none gap-[35px] p-0">
              {ITENS_DO_MENU.map((item) => (
                <li key={item.ancora}>
                  <HashLink smooth to={item.ancora} className={CLASSES_LINK_MENU}>
                    {item.rotulo}
                  </HashLink>
                </li>
              ))}
            </ul>
          </nav>

          {usuarioLogado ? (
            /* --- Visitante logado: atalhos, perfil e sair --- */
            <div className="ml-5 flex items-center gap-5">
              {/* Atalho de rastreio: só para o morador, e só enquanto a coleta
                  dele estiver em andamento */}
              {temColetaAtiva && usuarioLogado.tipoUsuario === "MORADOR" && (
                <Link
                  to="/rastreio"
                  className="flex items-center gap-2 rounded-md px-[15px] py-2 text-white
                             no-underline transition-colors duration-300 hover:bg-white/10"
                >
                  <i className="fas fa-map-location-dot"></i>
                  <span>Rastreio</span>
                </Link>
              )}

              {/* Avatar e saudação — levam ao perfil do usuário */}
              <Link
                to={linkDoPerfil}
                className="flex cursor-pointer items-center gap-2.5 text-white no-underline"
              >
                {urlDaFotoDePerfil(usuarioLogado) ? (
                  <img
                    src={urlDaFotoDePerfil(usuarioLogado)}
                    alt="Foto de perfil"
                    className="h-[35px] w-[35px] rounded-full object-cover"
                  />
                ) : (
                  <i className="fas fa-user-circle text-[28px]"></i>
                )}

                <span className="text-[1.1rem] font-medium">
                  Olá, {primeiroNome}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                /* font-[inherit] é necessário: sem ele o navegador aplica a
                   fonte padrão de botão, diferente do resto do cabeçalho. */
                className={`${CLASSES_AREA_LOGIN} cursor-pointer border-0 bg-transparent font-[inherit]`}
              >
                <span className="flex items-center text-[1.6rem] text-eco-400">
                  <i className="fas fa-sign-out-alt"></i>
                </span>
                <span className="text-[0.95rem] font-medium text-white">Sair</span>
              </button>
            </div>
          ) : (
            /* --- Visitante não logado: convite para entrar --- */
            <Link to="/login" className={`${CLASSES_AREA_LOGIN} ml-5`}>
              <span className="flex items-center text-[1.6rem] text-eco-400">
                <i className="fas fa-user-circle"></i>
              </span>
              <span className="text-[0.95rem] font-medium">Faça Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
