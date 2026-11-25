import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { requisitar, rotas, urlDaFotoDePerfil } from "../../services/api";
import { ehAtiva } from "../../constants/statusColeta";
import {
  EVENTOS,
  encerrarSessao,
  lerUsuarioLogado,
  rotaDoPainel,
} from "../../services/autenticacao";

/** Itens fixos do menu principal (âncoras das seções da página inicial e a Loja). */
const ITENS_DO_MENU = [
  { rotulo: "Início", ancora: "/home#home" },
  { rotulo: "Serviços", ancora: "/home#servicos" },
  { rotulo: "Parceiros", ancora: "/home#parceiros" },
  { rotulo: "Loja", ancora: "/loja" },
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
        (coleta) => coleta.morador?.id === usuario.id && ehAtiva(coleta.status)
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

  const linkDoPerfil =
    usuarioLogado?.tipoUsuario === "COOPERATIVA"
      ? "/conta-cooperativa"
      : usuarioLogado?.tipoUsuario === "COLETOR"
      ? "/conta-coletor"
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

  /* Abaixo de 1280px os links não cabem lado a lado: viram uma gaveta aberta
     pelo botão ☰. Antes eles estouravam a largura e empurravam todas as
     páginas para a direita no celular. */
  const [menuAberto, setMenuAberto] = useState(false);
  const fecharMenu = () => setMenuAberto(false);

  /** Esc fecha a gaveta, como em qualquer menu. */
  useEffect(() => {
    if (!menuAberto) return;

    const aoApertarTecla = (evento) => {
      if (evento.key === "Escape") setMenuAberto(false);
    };

    window.addEventListener("keydown", aoApertarTecla);
    return () => window.removeEventListener("keydown", aoApertarTecla);
  }, [menuAberto]);

  /** O atalho de rastreio aparece só para o morador com coleta em andamento. */
  const mostrarRastreio = temColetaAtiva && usuarioLogado?.tipoUsuario === "MORADOR";

  /** O atalho Minha Rota aparece para o coletor acessar o mapa/rota atual. */
  const mostrarMinhaRota = usuarioLogado?.tipoUsuario === "COLETOR";

  /** Foto de perfil, ou o ícone padrão quando não há foto. */
  const avatar = urlDaFotoDePerfil(usuarioLogado) ? (
    <img
      src={urlDaFotoDePerfil(usuarioLogado)}
      alt="Foto de perfil"
      className="h-[35px] w-[35px] rounded-full object-cover"
    />
  ) : (
    <i className="fas fa-user-circle text-[28px]"></i>
  );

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
                 justify-between border-b border-white/5 px-4 md:px-[5%]
                 bg-gradient-to-r from-eco-950/90 to-eco-900/90
                 backdrop-blur-[15px]"
    >
      <div className="mx-auto flex w-full max-w-full items-center justify-between">
        {/* Logotipo — volta para a página inicial */}
        <Link
          to="/"
          onClick={fecharMenu}
          className="text-[1.2rem] font-bold tracking-[1px] text-white no-underline"
        >
          <div className="flex items-center gap-3">
            <i className="fas fa-recycle text-[1.5rem] text-eco-400"></i>
            <span>EcoTech</span>
          </div>
        </Link>

        {/* ==================== COMPUTADOR (1280px ou mais) ==================== */}
        <div className="-mr-[50px] ml-auto hidden items-center gap-2.5 xl:flex">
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
              {mostrarRastreio && (
                <Link
                  to="/rastreio"
                  title="Rastreio"
                  className="flex items-center gap-2 rounded-md px-[15px] py-2 text-white
                             no-underline transition-colors duration-300 hover:bg-white/10"
                >
                  <i className="fas fa-map-location-dot"></i>
                  {/* Entre 1280 e 1536px só o ícone: com o texto, o menu de
                      quem está logado passava da largura da tela */}
                  <span className="hidden 2xl:inline">Rastreio</span>
                </Link>
              )}

              {mostrarMinhaRota && (
                <Link
                  to="/coletor"
                  title="Minha Rota"
                  className="flex items-center gap-2 rounded-md px-[15px] py-2 text-white
                             no-underline transition-colors duration-300 hover:bg-white/10"
                >
                  <i className="fas fa-route"></i>
                  <span>Minha Rota</span>
                </Link>
              )}

              {/* Avatar e saudação — levam ao perfil do usuário */}
              <Link
                to={linkDoPerfil}
                className="flex cursor-pointer items-center gap-2.5 text-white no-underline"
              >
                {avatar}
                <span className="text-[1.1rem] font-medium">Olá, {primeiroNome}</span>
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

        {/* ==================== CELULAR E TABLET ==================== */}
        <div className="ml-auto flex items-center gap-2 xl:hidden">
          {/* O rastreio fica à vista: é o que o morador mais procura enquanto
              espera o caminhão */}
          {mostrarRastreio && (
            <Link
              to="/rastreio"
              onClick={fecharMenu}
              aria-label="Rastreio"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-[1.2rem] text-white
                         no-underline transition-colors duration-300 hover:bg-white/10"
            >
              <i className="fas fa-map-location-dot"></i>
            </Link>
          )}

          {mostrarMinhaRota && (
            <Link
              to="/coletor"
              onClick={fecharMenu}
              aria-label="Minha Rota"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-[1.2rem] text-white
                         no-underline transition-colors duration-300 hover:bg-white/10"
            >
              <i className="fas fa-route"></i>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu-celular"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-0
                       bg-transparent text-[1.5rem] text-white transition-colors duration-300 hover:bg-white/10"
          >
            <i className={`fas ${menuAberto ? "fa-times" : "fa-bars"}`}></i>
          </button>
        </div>
      </div>

      {/* Gaveta do celular, logo abaixo do cabeçalho, e o fundo escurecido
          atrás dela: tocar fora fecha */}
      {menuAberto && (
        <>
          <div
            onClick={fecharMenu}
            className="fixed inset-x-0 bottom-0 top-cabecalho bg-black/40 xl:hidden"
          />

          <nav
            id="menu-celular"
            className="fixed inset-x-0 top-cabecalho max-h-[calc(100dvh-80px)] overflow-y-auto
                       border-t border-white/10 bg-gradient-to-b from-eco-950 to-eco-900
                       px-4 pb-6 pt-2 shadow-[0_12px_30px_rgba(0,0,0,0.35)] md:px-[5%] xl:hidden"
          >
            <ul className="m-0 list-none p-0">
              {ITENS_DO_MENU.map((item) => (
                <li key={item.ancora} className="border-b border-white/10">
                  <HashLink
                    smooth
                    to={item.ancora}
                    onClick={fecharMenu}
                    className="block py-3.5 text-base font-medium text-white no-underline
                               transition-colors duration-200 hover:text-eco-400"
                  >
                    {item.rotulo}
                  </HashLink>
                </li>
              ))}
            </ul>

            {usuarioLogado ? (
              <div className="mt-4 flex items-center justify-between gap-3">
                <Link
                  to={linkDoPerfil}
                  onClick={fecharMenu}
                  className="flex min-w-0 items-center gap-2.5 text-white no-underline"
                >
                  {avatar}
                  <span className="truncate text-base font-medium">Olá, {primeiroNome}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    fecharMenu();
                    handleLogout();
                  }}
                  className={`${CLASSES_AREA_LOGIN} shrink-0 cursor-pointer border border-white/15 bg-transparent font-[inherit]`}
                >
                  <i className="fas fa-sign-out-alt text-eco-400"></i>
                  <span className="text-[0.95rem] font-medium">Sair</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={fecharMenu}
                className="mt-4 flex items-center justify-center gap-2.5 rounded-xl bg-eco-600 py-3
                           text-base font-bold text-white no-underline transition-colors duration-200
                           hover:bg-eco-700"
              >
                <i className="fas fa-user-circle"></i>
                Faça Login
              </Link>
            )}
          </nav>
        </>
      )}
    </header>
  );
};

export default Header;
