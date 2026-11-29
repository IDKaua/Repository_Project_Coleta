import React, { useEffect, useRef, useState } from "react";

/**
 * Funcionalidades apresentadas na página inicial.
 *
 * `lado` define de onde o cartão entra na tela e de que lado fica a borda
 * verde: "direita" entra pela direita com o ícone à esquerda, e vice-versa.
 */
const FUNCIONALIDADES = [
  {
    id: 1,
    lado: "direita",
    icone: "fa-clipboard-check",
    titulo: "Agende sua coleta",
    desc: "Informe o tipo de equipamento, a quantidade e o endereço de coleta, além da variedade de resíduos eletrônicos, para que possamos realizar a gestão e o descarte correto de forma sustentável..",
  },
  {
    id: 2,
    lado: "esquerda",
    icone: "fa-chart-line",
    titulo: "Status e Triagem",
    desc: "Acompanhe todo o processo do seu lixo eletrônico em tempo real. Após a coleta, os itens passam por uma triagem onde são identificados, classificados e encaminhados para o destino correto, garantindo um descarte seguro e sustentável..",
  },
  {
    id: 3,
    lado: "direita",
    icone: "fa-bullseye",
    titulo: "Acumule pontos",
    desc: "A cada coleta realizada, você ganha pontos que podem ser acumulados em sua conta. Quanto mais você contribui com o descarte correto de resíduos eletrônicos, mais pontos recebe. Depois, é possível trocar esses pontos por descontos e benefícios exclusivos em nossas empresas parceiras..",
  },
  {
    id: 4,
    lado: "esquerda",
    icone: "fa-map-marked-alt",
    titulo: "Mapa e Histórico",
    desc: "Visualize no mapa os pontos de coleta disponíveis e acompanhe no histórico todos os seus descartes realizados, mantendo controle completo da sua contribuição para um meio ambiente mais limpo..",
  },
];

/* Aparência fixa do cartão.
   No celular ele vira uma coluna centralizada, com a borda verde no topo; a
   partir de 768px (md) passa a ser uma linha com o ícone ao lado do texto.
   Estas regras de celular estavam perdidas dentro do Footer.css — nada a ver
   com rodapé — e foram trazidas para o componente a que pertencem. */
const CLASSES_CARTAO =
  "flex flex-col items-center gap-7 rounded-[18px] border border-[#e8ece8] bg-white " +
  "px-5 py-6 text-center border-t-4 border-t-eco-500 " +
  "md:flex-row md:px-9 md:py-8 md:border-t md:border-t-[#e8ece8] " +
  "shadow-[0_6px_24px_rgba(0,0,0,0.07)] will-change-[transform,opacity,filter] " +
  "transition-[opacity,transform,filter,box-shadow] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(0,0,0,0.11)]";

/* Estado final: cartão no lugar, nítido e sem rotação. */
const CLASSES_VISIVEL =
  "translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100 blur-0";

/**
 * Seção "Funções" da página inicial.
 *
 * Cada cartão entra deslizando de um lado, com leve rotação e desfoque que
 * desaparecem conforme ele se acomoda. A animação de cada cartão dispara
 * quando ele entra na tela, e acontece uma única vez.
 */
const Funcoes = () => {
  const [cartoesVisiveis, setCartoesVisiveis] = useState(
    FUNCIONALIDADES.map(() => false)
  );
  const refsDosCartoes = useRef([]);

  /**
   * Cria um observador por cartão. Ao aparecer, o cartão é marcado como
   * visível e seu observador se desliga — a animação não se repete.
   */
  useEffect(() => {
    const observadores = refsDosCartoes.current.map((elemento, indice) => {
      if (!elemento) return null;

      const observador = new IntersectionObserver(
        ([entrada]) => {
          if (!entrada.isIntersecting) return;

          setCartoesVisiveis((anterior) => {
            const atualizado = [...anterior];
            atualizado[indice] = true;
            return atualizado;
          });

          observador.disconnect();
        },
        { threshold: 0.25 }
      );

      observador.observe(elemento);
      return observador;
    });

    return () => observadores.forEach((observador) => observador?.disconnect());
  }, []);

  return (
    <section id="funcoes" className="relative z-10 pb-20 pt-5">
      {/* Título com a barrinha verde que se dissolve para a direita */}
      <h2
        className="relative mb-10 inline-block text-left text-[clamp(1.8rem,4vw,2.8rem)]
                   font-black tracking-[-1px] text-carvao-700
                   after:absolute after:bottom-[-8px] after:left-0 after:h-1 after:w-[60%]
                   after:rounded-sm after:bg-[linear-gradient(to_right,#3da644,transparent)]
                   after:content-['']"
      >
        FUNÇÕES
      </h2>

      <div className="mx-auto flex max-w-[860px] flex-col gap-6">
        {FUNCIONALIDADES.map((item, indice) => {
          const entraPelaDireita = item.lado === "direita";

          /* Posição de partida da animação.
             No celular o cartão sobe de baixo (não há espaço lateral para o
             deslize); a partir de md ele entra pela lateral, girado e
             levemente desfocado, no sentido indicado por `lado`. */
          const classesEscondido = entraPelaDireita
            ? "translate-y-20 scale-[0.85] opacity-0 blur-[4px] md:translate-y-0 md:translate-x-[200px] md:rotate-2 md:blur-[2px]"
            : "translate-y-20 scale-[0.85] opacity-0 blur-[4px] md:translate-y-0 md:-translate-x-[200px] md:-rotate-2 md:blur-[2px]";

          /* A borda verde fica do lado por onde o cartão entrou — só no
             desktop, já que no celular ela aparece no topo do cartão. */
          const classesBorda = entraPelaDireita
            ? "md:border-l-4 md:border-l-eco-500"
            : "md:border-r-4 md:border-r-eco-500";

          /* No celular o ícone fica sempre acima do texto. Só a partir de md
             ele alterna de lado, junto com a borda verde. Antes a alternância
             valia também no celular, e metade dos cartões tinha o ícone
             embaixo, como se estivesse fora do lugar. */
          const icone = (
            <div
              className={`flex h-20 w-20 min-w-20 items-center justify-center rounded-2xl
                          bg-eco-500/12 text-[2rem] text-[#2f7d38]
                          transition-[background-color,transform] duration-300
                          group-hover:scale-[1.08] group-hover:bg-eco-500/22
                          ${entraPelaDireita ? "" : "md:order-last"}`}
            >
              <i className={`fas ${item.icone}`} />
            </div>
          );

          return (
            <div
              key={item.id}
              ref={(elemento) => (refsDosCartoes.current[indice] = elemento)}
              className={`group ${CLASSES_CARTAO} ${classesBorda} ${
                cartoesVisiveis[indice] ? CLASSES_VISIVEL : classesEscondido
              }`}
            >
              {icone}

              <div className="flex-1 text-center">
                <h3 className="mb-2.5 text-[clamp(1.1rem,2vw,1.35rem)] font-extrabold text-carvao-700">
                  {item.titulo}
                </h3>
                <p className="m-0 text-[clamp(0.88rem,1.3vw,0.97rem)] leading-[1.7] text-carvao-600">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Funcoes;
