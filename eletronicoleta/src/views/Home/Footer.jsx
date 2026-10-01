import React from "react";

/** Redes sociais exibidas no rodapé. */
const REDES_SOCIAIS = [
  { nome: "Instagram", icone: "fab fa-instagram" },
  { nome: "Facebook", icone: "fab fa-facebook-f" },
  { nome: "LinkedIn", icone: "fab fa-linkedin-in" },
  { nome: "Email", icone: "far fa-envelope" },
];

/* Título verde que encabeça cada uma das três colunas. */
const CLASSES_TITULO_COLUNA =
  "mb-4 text-base font-extrabold tracking-[0.2px] text-eco-500";

/* Link de texto do rodapé (termos de uso, política de privacidade). */
const CLASSES_LINK_LEGAL =
  "font-semibold text-eco-500 no-underline transition-colors duration-200 hover:text-[#2f7d38]";

/**
 * Rodapé da página inicial, dividido em três colunas:
 * identidade da marca, canais de contato e informações jurídicas.
 */
const Footer = () => {
  return (
    /* Ocupa a largura total da janela, "furando" o container de 90% da página
       inicial através dos deslocamentos negativos. */
    <footer
      className="relative left-1/2 right-1/2 z-10 -ml-[50vw] -mr-[50vw] mt-[60px] w-screen
                 border-t border-[#dde3dd] bg-[#d5d8d5] pb-9 pt-[52px]"
    >
      <div className="mx-auto grid w-[90%] max-w-[1100px] items-start gap-12 md:grid-cols-[1fr_1.4fr_1fr]">
        {/* ---------- COLUNA 1: identidade ---------- */}
        <div>
          <h4 className={CLASSES_TITULO_COLUNA}>Coluna de Identidade</h4>

          <p className="mb-5 text-[0.9rem] leading-[1.7] text-carvao-600">
            Missão Curta: "Inovação tecnológica
            <br />
            para um futuro sustentável.".
          </p>

          <p className="text-[0.82rem] text-[#8a9090]">© 2026 EcoTec</p>
        </div>

        {/* ---------- COLUNA 2: suporte e ações ---------- */}
        <div className="text-center">
          <h4 className={CLASSES_TITULO_COLUNA}>Coluna de Suporte e Ações</h4>

          <ul className="m-0 mb-5 flex list-none flex-col gap-2 p-0">
            <li className="flex items-center justify-center gap-2 text-[0.9rem] text-carvao-600">
              {/* Marcador redondo azul que identifica o canal de e-mail */}
              <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#4a7fb5]" />
              ecotech_corporativo@gmail.com
            </li>

            <li className="flex items-center justify-center gap-2 text-[0.9rem] text-carvao-600">
              <i className="far fa-comment-dots text-base text-eco-500" />
              WhatsApp de solicitações: (82) 98877-3322
            </li>
          </ul>

          <button
            type="button"
            className="w-full max-w-[300px] cursor-pointer rounded-[10px] border-0
                       bg-[linear-gradient(135deg,#3da644,#2f7d38)] px-6 py-[14px]
                       text-[0.92rem] font-bold leading-[1.5] text-white
                       shadow-[0_6px_18px_rgba(61,166,68,0.3)]
                       transition-[transform,box-shadow] duration-300
                       hover:-translate-y-[3px] hover:shadow-[0_10px_24px_rgba(61,166,68,0.4)]"
          >
            Cadastrar Minha Empresa no Programa
            <br />
            <span className="text-[0.82rem] font-normal opacity-[0.88]">
              (focado em B2B)
            </span>
          </button>

          <div className="mt-5">
            <p className="mb-3 text-[0.82rem] text-[#8a9090]">— Centralizado —</p>

            <div className="flex justify-center gap-[14px]">
              {REDES_SOCIAIS.map((rede) => (
                <a
                  key={rede.nome}
                  href="#"
                  aria-label={rede.nome}
                  className="flex h-10 w-10 items-center justify-center rounded-full
                             bg-[#e2e6e2] text-base text-carvao-700 no-underline
                             transition-[background-color,color,transform] duration-300
                             hover:-translate-y-[3px] hover:bg-eco-500 hover:text-white"
                >
                  <i className={rede.icone} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- COLUNA 3: segurança e jurídico ---------- */}
        <div className="text-center">
          <h4 className={CLASSES_TITULO_COLUNA}>Coluna de Segurança e Jurídico</h4>

          <div>
            <i className="fas fa-shield-alt mb-2.5 block text-[3rem] text-[#4a7fb5]" />

            <p className="mb-2.5 text-[0.95rem] font-extrabold text-carvao-700">
              Selo de Rastreabilidade Digital
            </p>

            <p className="mb-3 text-[0.88rem] text-carvao-600">
              <a href="#" className={CLASSES_LINK_LEGAL}>
                Termos de Uso
              </a>
              <span> | </span>
              <a href="#" className={CLASSES_LINK_LEGAL}>
                Política de Privacidade
              </a>
            </p>

            <p className="text-[0.85rem] leading-[1.6] text-carvao-600">
              Garantimos a segurança dos dados e o destino final correto dos
              materiais.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
