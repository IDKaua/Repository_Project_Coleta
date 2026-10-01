import React, { useEffect, useRef, useState } from "react";

/**
 * Empresas parceiras, divididas em dois grupos que se alternam na tela.
 * Cada logo é reproduzida com as cores da própria marca.
 */
const GRUPOS_DE_PARCEIROS = [
  [
    { nome: "SESI SENAI", fundo: "#d0e8f5", texto: "#1a5a8a", rotulo: "SESI|SENAI" },
    { nome: "Gerdau", fundo: "#f5c200", texto: "#003087", rotulo: "GO GERDAU" },
    { nome: "Grau", fundo: "#5aaa3a", texto: "#ffffff", rotulo: "grau técnico" },
    { nome: "Walmart", fundo: "#ffffff", texto: "#0071ce", rotulo: "Walmart ✦" },
  ],
  [
    { nome: "Shopee", fundo: "#ffffff", texto: "#ee4d2d", rotulo: "🛍 Shopee" },
    { nome: "C&A", fundo: "#ffffff", texto: "#003087", rotulo: "C&A" },
    { nome: "Natura", fundo: "#ffffff", texto: "#2e7d32", rotulo: "🌿 natura" },
    { nome: "Nestlé", fundo: "#ffffff", texto: "#c8102e", rotulo: "🌺 Nestlé" },
  ],
];

/** Tempo que cada grupo fica visível antes da troca. */
const INTERVALO_DA_TROCA_MS = 3000;

/** Duração do desaparecimento, antes do próximo grupo entrar. */
const DURACAO_DO_FADE_MS = 600;

/**
 * Seção "Empresas parceiras" da página inicial.
 *
 * Mostra quatro logos por vez, alternando entre dois grupos a cada 3 segundos.
 * A seção inteira entra animada na primeira vez que aparece na tela.
 */
const Parcerias = () => {
  const [indiceDoGrupo, setIndiceDoGrupo] = useState(0);
  const [saindo, setSaindo] = useState(false);
  const [visivel, setVisivel] = useState(false);
  const refSecao = useRef(null);

  /** Anima a entrada da seção na primeira vez que ela aparece na tela. */
  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true);
          observador.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (refSecao.current) observador.observe(refSecao.current);
    return () => observador.disconnect();
  }, []);

  /**
   * Alterna entre os dois grupos de logos.
   * A troca é feita em duas etapas: primeiro as logos atuais desaparecem,
   * só então o grupo muda — evitando que as marcas "pisquem" trocadas.
   */
  useEffect(() => {
    const intervalo = setInterval(() => {
      setSaindo(true);

      setTimeout(() => {
        setIndiceDoGrupo((anterior) => (anterior === 0 ? 1 : 0));
        setSaindo(false);
      }, DURACAO_DO_FADE_MS);
    }, INTERVALO_DA_TROCA_MS);

    return () => clearInterval(intervalo);
  }, []);

  const parceirosAtuais = GRUPOS_DE_PARCEIROS[indiceDoGrupo];

  return (
    <section
      id="parceiros"
      ref={refSecao}
      className={`relative z-10 py-[60px] text-center
                  transition-[opacity,transform] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]
                  ${visivel ? "translate-y-0 opacity-100" : "translate-y-[60px] opacity-0"}`}
    >
      <h2 className="mb-[14px] text-[clamp(1.6rem,3.5vw,2.4rem)] font-black tracking-[-0.5px] text-carvao-700">
        Empresas parceiras da <span className="text-eco-500">EcoTech</span>
      </h2>

      <p className="mx-auto mb-10 max-w-[600px] text-[clamp(0.95rem,1.5vw,1.1rem)] leading-[1.6] text-carvao-600">
        Com a <strong>EcoTech</strong>, os utilizadores podem acumular pontos com
        ações sustentáveis e trocá-los por descontos exclusivos. Converta os seus
        pontos em vantagens e aproveite benefícios especiais.
      </p>

      {/* Grade de logos: 2 colunas no celular, 4 a partir do tablet */}
      <div
        className={`mx-auto grid max-w-[400px] grid-cols-2 gap-5 transition-[opacity,transform]
                    duration-500 md:max-w-[860px] md:grid-cols-4
                    ${
                      saindo
                        ? "translate-y-5 scale-[0.96] opacity-0"
                        : "translate-y-0 scale-100 opacity-100"
                    }`}
      >
        {parceirosAtuais.map((empresa) => (
          <div
            key={empresa.nome}
            style={{ background: empresa.fundo, color: empresa.texto }}
            className="flex min-h-[90px] items-center justify-center rounded-2xl px-4 py-7
                       text-[clamp(0.85rem,1.5vw,1.05rem)] font-extrabold tracking-[0.3px]
                       shadow-[0_6px_20px_rgba(0,0,0,0.07)]
                       transition-[transform,box-shadow] duration-300
                       hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.12)]"
          >
            <span>{empresa.rotulo}</span>
          </div>
        ))}
      </div>

      {/* Bolinhas indicando qual dos dois grupos está à mostra */}
      <div className="mt-6 flex justify-center gap-2">
        {GRUPOS_DE_PARCEIROS.map((_, indice) => (
          <span
            key={indice}
            className={`inline-block h-2 w-2 rounded-full transition-[background-color,transform] duration-[400ms]
                        ${
                          indiceDoGrupo === indice
                            ? "scale-[1.3] bg-eco-500"
                            : "bg-[#c5ccc5]"
                        }`}
          />
        ))}
      </div>
    </section>
  );
};

export default Parcerias;
