import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { TEMAS_DA_CAMPANHA } from "./dadosCampanha";
import CampanhaModal from "./CampanhaModal";

/** Quantos cartões cabem na primeira linha da grade (no desktop). */
const CARTOES_POR_LINHA = 2;

/**
 * Seção "Campanha de conscientização" da página inicial.
 *
 * Quatro cartões apresentam os impactos do descarte incorreto de eletrônicos.
 * Eles entram deslizando das laterais e colidindo no centro; a segunda linha
 * entra um pouco depois, criando o efeito de onda.
 *
 * Cada cartão abre uma janela com o conteúdo completo do tema.
 */
const Campanha = () => {
  const [animacaoIniciada, setAnimacaoIniciada] = useState(false);
  const [temaNoModal, setTemaNoModal] = useState(null);
  const refGrade = useRef(null);

  /**
   * Dispara a animação de entrada quando a grade aparece na tela.
   *
   * A versão anterior fazia isso manipulando o DOM na mão
   * (`querySelectorAll('.row-1').forEach(...classList.add)`), o que contorna o
   * React e quebra sempre que um nome de classe muda. Agora é um estado: o
   * React cuida de aplicar as classes.
   */
  useEffect(() => {
    const grade = refGrade.current;
    if (!grade) return;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setAnimacaoIniciada(true);
          observador.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observador.observe(grade);
    return () => observador.disconnect();
  }, []);

  /** Fecha a janela de leitura. Memorizada porque o modal a usa num efeito. */
  const fecharModal = useCallback(() => setTemaNoModal(null), []);

  return (
    <>
      {/* 100px de respiro só a partir de md: no celular, somado ao pb-20 da
          seção de fora, virava um vazio de quase 200px antes de "Sobre Nós" */}
      <section className="py-12 text-center md:py-[100px]">
        <header>
          <h2 className="mb-[15px] text-[2rem] font-extrabold text-black">
            CAMPANHA DE CONSCIENTIZAÇÃO
          </h2>
          <p className="mb-[50px] text-[#666]">
            Conheça os impactos da poluição de resíduos eletrônicos no meio
            ambiente:
          </p>
        </header>

        {/* overflow-hidden impede que os cartões apareçam fora da tela
            enquanto estão deslizando para dentro */}
        <div
          ref={refGrade}
          className="grid grid-cols-1 gap-[30px] overflow-hidden min-[900px]:grid-cols-2"
        >
          {TEMAS_DA_CAMPANHA.map((tema, indice) => {
            const { Icone } = tema;
            const ehSegundaLinha = indice >= CARTOES_POR_LINHA;
            const entraPelaEsquerda = tema.entradaPor === "esquerda";

            /* Animação de entrada, no sentido correspondente.

               A posição inicial NÃO é definida por classe utilitária aqui, e
               isso é proposital: o Tailwind v4 posiciona usando as propriedades
               `translate`/`rotate`/`scale`, enquanto os @keyframes animam
               `transform`. As duas coisas se somam em vez de uma substituir a
               outra — com as duas ligadas, o cartão terminava a animação e
               continuava 120% fora da tela.

               Como os @keyframes já começam na posição de fora (0% do
               keyframe) e o `forwards` segura o estado final, basta o
               `opacity-0` abaixo esconder o cartão até a animação começar. */
            const animacao = entraPelaEsquerda
              ? "animate-colidir-vertical min-[900px]:animate-colidir-esquerda"
              : "animate-colidir-vertical min-[900px]:animate-colidir-direita";

            return (
              <div
                key={tema.title}
                style={{ background: tema.fundo }}
                className={`group relative rounded-[20px] border border-black/5 p-[25px] text-left
                            opacity-0 shadow-[0_10px_25px_rgba(0,0,0,0.03)]
                            will-change-[transform,opacity]
                            ${animacaoIniciada ? animacao : ""}
                            ${ehSegundaLinha ? "[animation-delay:0.25s]" : ""}`}
              >
                <div className="mb-5 flex items-center gap-3">
                  <Icone size={24} style={{ color: tema.corIcone }} />
                  <h3 className="m-0 text-[1.25rem] text-[#333]">{tema.title}</h3>
                </div>

                {/* No celular a imagem fica em cima do texto; no desktop, ao lado */}
                <div className="mb-[50px] flex flex-col gap-5 min-[900px]:flex-row">
                  <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl bg-[#e0e0e0] min-[900px]:h-[90px] min-[900px]:w-[120px] min-[900px]:min-w-[120px]">
                    <img
                      src={tema.image}
                      alt={tema.imageAlt}
                      loading="lazy"
                      /* As imagens vêm de bancos externos. Se alguma sair do
                         ar, escondemos a <img> e o ícone atrás dela aparece. */
                      onError={(evento) => {
                        evento.currentTarget.style.display = "none";
                      }}
                      className="block h-full w-full rounded-xl object-cover object-center
                                 transition-transform duration-[400ms] group-hover:scale-[1.06]"
                    />

                    {/* Substituto exibido quando a imagem não carrega */}
                    <div className="absolute inset-0 -z-[1] flex items-center justify-center rounded-xl bg-[#e8e8e8] opacity-50">
                      <Icone size={24} style={{ color: tema.corIcone }} />
                    </div>
                  </div>

                  <p className="text-[0.95rem] leading-[1.5] text-[#555]">
                    {tema.text}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setTemaNoModal(tema)}
                  className="absolute bottom-[25px] right-[25px] flex cursor-pointer items-center gap-2
                             rounded-[10px] border-0 bg-[#2d5a27] px-5 py-2.5 text-[0.85rem]
                             font-semibold text-white
                             transition-[background-color,transform] duration-300
                             hover:-translate-y-0.5 hover:bg-[#1e3d1a]"
                >
                  Leia sobre <ArrowRight size={14} />
                </button>
              </div>
            );
          })}
        </div>

        <footer className="mx-auto mt-[60px] max-w-[700px] italic text-[#525252]">
          <p>
            Conscientize-se: uma sociedade unida contra a poluição é mais forte e
            capaz de proteger o meio ambiente para as futuras gerações.
          </p>
        </footer>
      </section>

      {temaNoModal && (
        <CampanhaModal tema={temaNoModal} aoFechar={fecharModal} />
      )}
    </>
  );
};

export default Campanha;
