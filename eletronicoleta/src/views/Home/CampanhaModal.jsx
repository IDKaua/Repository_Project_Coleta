import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import { X, ExternalLink } from "lucide-react";

/**
 * Janela com o conteúdo completo de um tema da campanha de conscientização:
 * texto de contexto, estatísticas, dicas práticas e link para a fonte.
 *
 * Renderizada por createPortal, direto no <body>, para não ser afetada pelo
 * `overflow: hidden` da grade de cartões.
 *
 * @param {object}   tema     Tema selecionado (ver dadosCampanha.js).
 * @param {Function} aoFechar Chamada ao fechar pelo X, pelo fundo ou pelo Esc.
 */
const CampanhaModal = ({ tema, aoFechar }) => {
  const { Icone } = tema;

  /** Trava a rolagem da página e habilita o fechamento pela tecla Esc. */
  useEffect(() => {
    const rolagemOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const aoTeclar = (evento) => {
      if (evento.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", aoTeclar);

    return () => {
      document.body.style.overflow = rolagemOriginal;
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [aoFechar]);

  return ReactDOM.createPortal(
    <div
      onClick={aoFechar}
      role="presentation"
      className="fixed inset-0 z-[9999] flex animate-surgir-fundo items-center justify-center
                 bg-black/65 p-5 backdrop-blur-[6px]"
    >
      <div
        onClick={(evento) => evento.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={tema.title}
        className="max-h-[95vh] w-full max-w-[680px] animate-surgir-modal overflow-y-auto
                   rounded-[18px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.3)]
                   sm:max-h-[90vh] sm:rounded-3xl"
      >
        {/* ---------- Cabeçalho, na cor do tema ---------- */}
        <div
          style={{ background: tema.corModal }}
          className="relative flex items-center gap-[14px] rounded-t-3xl px-7 py-6"
        >
          <Icone size={24} className="shrink-0 text-white/85" />

          <h2 className="m-0 flex-1 text-[1.35rem] font-extrabold text-white">
            {tema.title}
          </h2>

          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center
                       rounded-full border-0 bg-white/20 text-white
                       transition-[background-color,transform] duration-200
                       hover:rotate-90 hover:bg-white/35"
          >
            <X size={22} />
          </button>
        </div>

        {/* ---------- Imagem ilustrativa ---------- */}
        <div className="h-40 w-full overflow-hidden sm:h-[220px]">
          <img
            src={tema.image}
            alt={tema.imageAlt}
            /* Algumas imagens vêm de bancos externos e podem sair do ar;
               nesse caso a imagem some em vez de mostrar o ícone quebrado. */
            onError={(evento) => (evento.currentTarget.style.display = "none")}
            className="block h-full w-full object-cover object-center"
          />
        </div>

        {/* ---------- Corpo ---------- */}
        <div className="flex flex-col gap-5 px-[18px] pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-7">
          <p className="m-0 text-[1.05rem] font-semibold leading-[1.6] text-[#333]">
            {tema.details.intro}
          </p>

          <div className="flex flex-col gap-[14px]">
            {tema.details.paragraphs.map((paragrafo, indice) => (
              <p key={indice} className="m-0 text-[0.95rem] leading-[1.7] text-[#555]">
                {paragrafo}
              </p>
            ))}
          </div>

          {/* Estatísticas: empilhadas no celular, lado a lado no desktop */}
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            {tema.details.stats.map((estatistica, indice) => (
              <div
                key={indice}
                /* A borda superior recebe a cor do tema, por isso vai inline */
                style={{ borderTopColor: tema.corModal }}
                className="flex flex-1 flex-col gap-1.5 rounded-[14px] border-t-4 border-t-transparent
                           bg-[#f8f8f8] p-4 text-center sm:min-w-[130px]"
              >
                <span
                  style={{ color: tema.corModal }}
                  className="text-[1.5rem] font-extrabold leading-none"
                >
                  {estatistica.value}
                </span>
                <span className="text-[0.78rem] leading-[1.3] text-[#666]">
                  {estatistica.label}
                </span>
              </div>
            ))}
          </div>

          {/* Dicas práticas */}
          <div className="rounded-[14px] bg-[#f0f7f0] px-5 py-[18px]">
            <h4 className="m-0 mb-2.5 text-[0.95rem] font-bold text-eco-800">
              💡 O que você pode fazer:
            </h4>
            <ul className="m-0 flex flex-col gap-1.5 pl-[18px]">
              {tema.details.tips.map((dica, indice) => (
                <li key={indice} className="text-[0.9rem] leading-[1.5] text-[#444]">
                  {dica}
                </li>
              ))}
            </ul>
          </div>

          {/* Fonte da informação */}
          <a
            href={tema.newsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ background: tema.corModal }}
            className="inline-flex w-fit items-center gap-2 rounded-xl px-6 py-3
                       text-[0.9rem] font-semibold text-white no-underline
                       transition-[opacity,transform] duration-200
                       hover:-translate-y-0.5 hover:opacity-[0.88]"
          >
            Saiba mais <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CampanhaModal;
