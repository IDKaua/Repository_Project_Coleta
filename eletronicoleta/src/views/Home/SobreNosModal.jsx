import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import { X, ExternalLink } from "lucide-react";

/**
 * Janela com o texto completo de um dos cartões da seção "Sobre Nós".
 *
 * É renderizada com createPortal, ou seja, fora da árvore da seção e
 * diretamente no <body>. Isso evita que qualquer `overflow` ou `transform`
 * de um elemento pai corte ou desloque a janela — problema comum quando um
 * modal fica preso dentro de uma seção animada, como é o caso aqui.
 *
 * @param {object}   cartao  Cartão selecionado (ver dadosSobreNos.js).
 * @param {Function} aoFechar Chamada ao fechar pelo X, pelo fundo ou pelo Esc.
 */
const SobreNosModal = ({ cartao, aoFechar }) => {
  /**
   * Enquanto a janela está aberta:
   *  - trava a rolagem da página ao fundo, para o usuário não "perder" o modal
   *  - permite fechar com a tecla Esc
   * Ao fechar, ambos os comportamentos são desfeitos.
   */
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
    /* Fundo escurecido — clicar aqui fecha a janela */
    <div
      onClick={aoFechar}
      role="presentation"
      className="fixed inset-0 z-[9999] flex animate-surgir-fundo items-center justify-center
                 bg-black/60 p-5 backdrop-blur-[6px]"
    >
      {/* stopPropagation evita que um clique dentro da janela feche o modal */}
      <div
        onClick={(evento) => evento.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={cartao.titulo}
        className="max-h-[94vh] w-full max-w-[640px] animate-surgir-modal overflow-y-auto
                   rounded-[18px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.28)]
                   sm:max-h-[88vh] sm:rounded-3xl"
      >
        {/* ---------- Cabeçalho colorido ---------- */}
        <div
          style={{ background: cartao.modalCor }}
          className="flex items-center gap-[14px] rounded-t-3xl px-[26px] py-[22px]"
        >
          <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] bg-white/20 text-[1.2rem] text-white">
            <i className={`fas ${cartao.icone}`}></i>
          </div>

          <h2 className="m-0 flex-1 text-[1.3rem] font-extrabold text-white">
            {cartao.titulo}
          </h2>

          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center
                       rounded-full border-0 bg-white/20 text-white
                       transition-[background-color,transform] duration-200
                       hover:rotate-90 hover:bg-white/35"
          >
            <X size={20} />
          </button>
        </div>

        {/* ---------- Corpo ---------- */}
        <div className="flex flex-col gap-5 px-4 pb-6 pt-5 sm:px-[30px] sm:pb-8 sm:pt-7">
          <p className="m-0 text-[1.05rem] font-bold leading-[1.6] text-[#2a2a2a]">
            {cartao.modal.intro}
          </p>

          <div className="flex flex-col gap-[14px]">
            {cartao.modal.paragraphs.map((paragrafo, indice) => (
              <p key={indice} className="m-0 text-[0.93rem] leading-[1.75] text-[#555]">
                {paragrafo}
              </p>
            ))}
          </div>

          {/* Destaques: uma coluna no celular, duas a partir do tablet */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {cartao.modal.destaques.map((destaque, indice) => (
              <div
                key={indice}
                /* A borda esquerda recebe a cor do cartão, por isso vai inline */
                style={{ borderLeftColor: cartao.modalCor }}
                className="flex items-center gap-2.5 rounded-xl border-l-4 border-l-transparent
                           bg-[#f7f7f7] px-[14px] py-3"
              >
                <span className="shrink-0 text-[1.3rem]">{destaque.icone}</span>
                <span className="text-[0.85rem] font-semibold leading-[1.4] text-[#333]">
                  {destaque.texto}
                </span>
              </div>
            ))}
          </div>

          {/* Leitura complementar em site externo */}
          <a
            href={cartao.modal.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{ background: cartao.modalCor }}
            className="inline-flex w-fit items-center gap-2 rounded-xl px-[22px] py-3
                       text-[0.88rem] font-bold text-white no-underline
                       transition-[opacity,transform] duration-200
                       hover:-translate-y-0.5 hover:opacity-85"
          >
            {cartao.modal.linkLabel} <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SobreNosModal;
