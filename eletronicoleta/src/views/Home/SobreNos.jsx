import React, { useCallback, useEffect, useRef, useState } from "react";
import { CARTOES_SOBRE_NOS } from "./dadosSobreNos";
import SobreNosModal from "./SobreNosModal";

/** Atraso entre a entrada de um cartão e a do seguinte, criando o efeito cascata. */
const ATRASO_ENTRE_CARTOES_MS = 200;

/**
 * Seção "Sobre Nós" da página inicial.
 *
 * Mostra três cartões coloridos com missão, objetivo e diferenciais. Cada um
 * abre uma janela com o texto completo. Os cartões entram em cascata conforme
 * aparecem na tela.
 */
const SobreNos = () => {
  const [secaoVisivel, setSecaoVisivel] = useState(false);
  const [cartoesVisiveis, setCartoesVisiveis] = useState(
    CARTOES_SOBRE_NOS.map(() => false)
  );
  const [cartaoNoModal, setCartaoNoModal] = useState(null);

  const refSecao = useRef(null);
  const refsDosCartoes = useRef([]);

  /** Anima a entrada da seção quando ela aparece pela primeira vez. */
  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setSecaoVisivel(true);
          observador.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (refSecao.current) observador.observe(refSecao.current);
    return () => observador.disconnect();
  }, []);

  /**
   * Anima os cartões em cascata: o primeiro entra imediatamente, o segundo
   * 200ms depois, e assim por diante. Cada observador se desliga após disparar.
   */
  useEffect(() => {
    const temporizadores = [];

    const observadores = refsDosCartoes.current.map((elemento, indice) => {
      if (!elemento) return null;

      const observador = new IntersectionObserver(
        ([entrada]) => {
          if (!entrada.isIntersecting) return;

          temporizadores.push(
            setTimeout(() => {
              setCartoesVisiveis((anterior) => {
                const atualizado = [...anterior];
                atualizado[indice] = true;
                return atualizado;
              });
            }, indice * ATRASO_ENTRE_CARTOES_MS)
          );

          observador.disconnect();
        },
        { threshold: 0.2 }
      );

      observador.observe(elemento);
      return observador;
    });

    // Limpa observadores e temporizadores pendentes ao sair da tela.
    return () => {
      observadores.forEach((observador) => observador?.disconnect());
      temporizadores.forEach(clearTimeout);
    };
  }, []);

  /** Fecha a janela de leitura. Memorizada porque o modal a usa num efeito. */
  const fecharModal = useCallback(() => setCartaoNoModal(null), []);

  return (
    <>
      <section
        id="sobre"
        ref={refSecao}
        className={`relative z-10 pb-14 pt-12 text-center md:pb-[100px] md:pt-20
                    transition-[opacity,transform] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]
                    ${secaoVisivel ? "translate-y-0 opacity-100" : "translate-y-[60px] opacity-0"}`}
      >
        <div className="mb-5">
          {/* Título com o traço verde que se dissolve nas duas pontas */}
          <h2
            className="relative mb-4 inline-block text-[clamp(1.4rem,3vw,2rem)] font-black
                       tracking-[3px] text-carvao-700
                       after:absolute after:bottom-[-8px] after:left-1/2 after:h-[3px] after:w-1/2
                       after:-translate-x-1/2 after:rounded-sm
                       after:bg-[linear-gradient(to_right,transparent,#3da644,transparent)]
                       after:content-['']"
          >
            SOBRE NÓS
          </h2>

          <p className="mx-auto mt-5 max-w-[960px] text-center text-[clamp(0.9rem,1.4vw,1.05rem)] leading-[1.7] text-carvao-600">
            "Somos uma empresa dedicada à gestão inteligente e reciclagem de
            resíduos eletrônicos. Nossa missão é liderar a transição para uma
            economia circular, garantindo que a tecnologia obsoleta não se torne
            um problema ambiental. Utilizamos uma abordagem 100% sustentável,
            segura e transparente para minimizar o impacto na natureza,
            promovendo o descarte consciente e a reciclagem responsável de
            componentes eletrônicos."
          </p>
        </div>

        <h3 className="my-[30px] mb-12 text-[clamp(3rem,9vw,6rem)] font-black leading-none tracking-[-2px] text-[#1a2e22]">
          ECO <span className="text-eco-500">TECH</span>
        </h3>

        {/* Cartões: coluna única no celular, três colunas a partir de 900px */}
        <div className="mx-auto grid max-w-[420px] grid-cols-1 gap-7 min-[900px]:max-w-[960px] min-[900px]:grid-cols-3">
          {CARTOES_SOBRE_NOS.map((cartao, indice) => (
            <div
              key={cartao.id}
              ref={(elemento) => (refsDosCartoes.current[indice] = elemento)}
              style={{ background: cartao.cor }}
              className={`flex flex-col gap-3 rounded-[20px] px-6 pb-5 pt-7 text-left text-white
                          shadow-[0_10px_30px_rgba(0,0,0,0.12)]
                          will-change-[transform,opacity,filter]
                          transition-[opacity,transform,filter,box-shadow] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]
                          hover:-translate-y-2 hover:scale-[1.02] hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)]
                          ${
                            cartoesVisiveis[indice]
                              ? "translate-y-0 scale-100 opacity-100 blur-0"
                              : "translate-y-[120px] scale-75 opacity-0 blur-[4px]"
                          }`}
            >
              <div className="flex items-center gap-[14px]">
                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] bg-white/25 text-[1.2rem]">
                  <i className={`fas ${cartao.icone}`}></i>
                </div>
                <h4 className="m-0 text-[1.05rem] font-extrabold">{cartao.titulo}</h4>
              </div>

              <p className="m-0 text-[0.9rem] font-bold leading-[1.5] opacity-95">
                {cartao.desc}
              </p>

              <hr className="m-0 border-0 border-t border-white/35" />

              {/* flex-1 empurra o botão para a base, alinhando os três cartões */}
              <ul className="m-0 flex flex-1 list-none flex-col gap-1.5 p-0">
                {cartao.items.map((item, indiceItem) => (
                  <li
                    key={indiceItem}
                    /* O marcador "•" é desenhado pelo ::before para poder ter
                       opacidade diferente da do texto. */
                    className="relative pl-[14px] text-[0.88rem] opacity-90
                               before:absolute before:left-0 before:opacity-70 before:content-['•']"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCartaoNoModal(cartao)}
                  className="cursor-pointer rounded-lg border border-white/40 bg-white/20
                             px-[18px] py-2 text-[0.85rem] font-bold text-white
                             transition-[background-color,transform] duration-300
                             hover:-translate-y-0.5 hover:bg-white/35"
                >
                  Leia sobre
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {cartaoNoModal && (
        <SobreNosModal cartao={cartaoNoModal} aoFechar={fecharModal} />
      )}
    </>
  );
};

export default SobreNos;
