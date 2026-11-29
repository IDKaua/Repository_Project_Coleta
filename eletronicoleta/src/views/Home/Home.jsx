import React, { useEffect, useRef, useState } from "react";
import ServiceCard from "../../components/ServiceCard/ServiceCard";
import Campanha from "./Campanha";
import Parcerias from "./Parcerias";
import Funcoes from "./Funcoes";
import SobreNos from "./SobreNos";
import Footer from "./Footer";
import imagemHero from "../../assets/imagemrecicladois.jpeg";

/**
 * Cartões de acesso rápido exibidos na seção "Serviços".
 * Ficam numa lista para que incluir um novo perfil seja só acrescentar um item.
 */
const CARTOES_DE_SERVICO = [
  { tipo: "USUÁRIO", icone: "fa-house-user", desc: "Solicite coletas agora." },
  { tipo: "COOPERATIVA", icone: "fa-building", desc: "Gerencie sua equipe." },
  { tipo: "COLETOR", icone: "fa-truck-fast", desc: "Veja suas rotas." },
];

/* Fundo da página: um brilho verde no canto superior esquerdo sobre um
   degradê cinza-claro que desce a página inteira. */
const FUNDO_DA_PAGINA =
  "bg-[radial-gradient(circle_at_top_left,rgba(15,61,46,0.08),transparent_25%),linear-gradient(to_bottom,#eef0ef_0%,#f6f7f7_45%,#f1f3f2_100%)]";

/* Detalhe decorativo: uma faixa verde arredondada e inclinada no canto
   inferior direito da página. Não recebe cliques (pointer-events-none). */
const DETALHE_CANTO_INFERIOR =
  "after:pointer-events-none after:absolute after:bottom-[-40px] after:right-[-8%] after:z-0 " +
  "after:h-[180px] after:w-[90%] after:rotate-[-8deg] after:rounded-[50%_0_0_0] " +
  "after:bg-[linear-gradient(90deg,rgba(111,190,134,0.10),rgba(15,61,46,0.08))] " +
  "after:content-[''] lg:after:h-[260px] lg:after:w-[70%]";

/* Véu escuro sobre a foto do topo, para o texto branco ficar legível. */
const VEU_DO_HERO =
  "before:pointer-events-none before:absolute before:inset-0 before:z-0 before:content-[''] " +
  "before:bg-[linear-gradient(to_bottom,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.08)_55%,rgba(0,0,0,0.28)_100%)]";

/**
 * Página inicial pública do EcoTech.
 *
 * Monta a sequência de seções da página: topo com a marca, cartões de acesso,
 * parceiros, funções, campanhas, sobre nós e rodapé.
 *
 * Duas seções entram animadas conforme o usuário rola a página, usando o
 * IntersectionObserver do próprio navegador (sem biblioteca extra).
 */
const Home = () => {
  // Os cartões aparecem e somem conforme entram e saem da tela.
  const [cartoesVisiveis, setCartoesVisiveis] = useState(false);
  const refCartoes = useRef(null);

  // O título "CAMPANHAS" anima uma única vez, na primeira vez que é visto.
  const [tituloCampanhasVisivel, setTituloCampanhasVisivel] = useState(false);
  const refCampanhas = useRef(null);

  /** Observa a seção de cartões: mostra ao entrar na tela, esconde ao sair. */
  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => setCartoesVisiveis(entrada.isIntersecting),
      { threshold: 0.15 }
    );

    if (refCartoes.current) observador.observe(refCartoes.current);
    return () => observador.disconnect();
  }, []);

  /**
   * Observa o título das campanhas. Diferente dos cartões, aqui o observador
   * se desconecta após a primeira aparição: a animação acontece uma vez só.
   */
  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setTituloCampanhasVisivel(true);
          observador.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (refCampanhas.current) observador.observe(refCampanhas.current);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      className={`relative min-h-screen w-full overflow-clip pt-20
                  ${FUNDO_DA_PAGINA} ${DETALHE_CANTO_INFERIOR}`}
    >
      <main className="relative z-10 mx-auto w-[90%] max-w-[1400px]">
        {/* ==================== TOPO (HERO) ====================
            Ocupa a largura total da janela. Como está dentro de um container
            de 90%, os deslocamentos negativos abaixo "furam" essa limitação. */}
        <section
          id="home"
          style={{ backgroundImage: `url(${imagemHero})` }}
          className={`relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex w-screen
                      min-h-[85vh] items-center justify-center bg-cover bg-center bg-no-repeat
                      px-5 pb-[60px] pt-[110px] text-center
                      lg:min-h-screen lg:pt-[120px] ${VEU_DO_HERO}`}
        >
          <div className="relative z-[1] mt-[60px] flex max-w-[900px] flex-col items-center gap-1.5">
            <i className="fas fa-recycle -mt-[100px] inline-block animate-girar-reciclagem text-[5rem] text-[#4caf50]"></i>

            <h1 className="m-0 mt-5 text-[clamp(2rem,8vw,3.5rem)] font-black leading-none tracking-[-3px] text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.35)]">
              ECO <span className="text-eco-500">TECH</span>
            </h1>

            <p className="my-5 mb-20 text-[clamp(1.1rem,2vw,1.7rem)] text-black [text-shadow:0_1px_6px_rgba(0,0,0,0.4)]">
              Sua plataforma de gestão de resíduos eletrônicos.
            </p>

            {/* Pílula de vidro que pisca convidando o usuário a rolar a página */}
            <div className="mx-auto mt-[50px] inline-flex w-fit animate-pular flex-col items-center gap-2 rounded-[40px] border border-[#4caf50]/35 bg-black/20 px-6 py-2.5 font-bold tracking-[0.3px] text-[#22f834] backdrop-blur-[6px] [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]">
              <span>Role para explorar</span>
              <i className="fas fa-chevron-down text-[1.4rem] text-white"></i>
            </div>
          </div>
        </section>

        {/* ==================== CARTÕES DE SERVIÇO ==================== */}
        <section
          id="servicos"
          ref={refCartoes}
          className={`relative z-10 pb-[120px] pt-[30px]
                      transition-all duration-[800ms] ease-[cubic-bezier(0.4,0,0.2,1)]
                      ${cartoesVisiveis ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"}`}
        >
          <div className="mx-auto grid w-full max-w-[520px] grid-cols-1 gap-9 lg:mx-0 lg:max-w-full lg:grid-cols-3">
            {CARTOES_DE_SERVICO.map((cartao) => (
              <ServiceCard
                key={cartao.tipo}
                tipo={cartao.tipo}
                icone={cartao.icone}
                desc={cartao.desc}
              />
            ))}
          </div>
        </section>

        <Parcerias />

        <Funcoes />

        {/* ==================== CAMPANHAS ==================== */}
        <section id="campanha" ref={refCampanhas} className="relative z-10 pb-20">
          <h2
            className={`relative mb-4 inline-block text-[clamp(1.8rem,4vw,2.8rem)] font-black
                        tracking-[-1px] text-carvao-700
                        transition-[opacity,transform] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]
                        after:absolute after:bottom-[-8px] after:left-0 after:h-1 after:rounded-sm
                        after:bg-[linear-gradient(to_right,#3da644,transparent)]
                        after:transition-[width] after:duration-[800ms] after:delay-500 after:content-['']
                        ${
                          tituloCampanhasVisivel
                            ? "translate-y-0 scale-100 opacity-100 after:w-[60%]"
                            : "translate-y-[70px] scale-[0.85] opacity-0 after:w-0"
                        }`}
          >
            CAMPANHAS
          </h2>

          <Campanha />
        </section>

        <SobreNos />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
