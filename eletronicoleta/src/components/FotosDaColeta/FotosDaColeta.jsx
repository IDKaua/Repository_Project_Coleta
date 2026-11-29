import React from "react";
import { rotas } from "../../services/api";

/** Tamanho das miniaturas: pequeno cabe numa linha de tabela. */
const TAMANHOS = {
  pequeno: "h-10 w-10",
  medio: "h-16 w-16",
};

/**
 * Miniaturas das fotos que o morador anexou à coleta.
 *
 * Clicar abre a foto inteira numa aba nova. A imagem vem direto da API pelo
 * src do <img>; o navegador manda o cookie de login junto, e o back-end só
 * entrega a quem pode ver aquela coleta.
 *
 * Não desenha nada se a coleta não tem foto.
 *
 * @param {number}   coletaId Id da coleta.
 * @param {number[]} fotos    Ids das fotos (campo `fotos` da coleta na API).
 * @param {string}   tamanho  "pequeno" (tabelas) ou "medio".
 */
const FotosDaColeta = ({ coletaId, fotos, tamanho = "pequeno" }) => {
  if (!fotos?.length) return null;

  return (
    <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
      {fotos.map((fotoId, indice) => (
        <a
          key={fotoId}
          href={rotas.fotoDaColeta(coletaId, fotoId)}
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir a foto em tamanho real"
          className={`${TAMANHOS[tamanho]} block shrink-0 overflow-hidden rounded-md border border-[#e5e7eb]
                      transition-transform duration-200 hover:scale-105`}
        >
          <img
            src={rotas.fotoDaColeta(coletaId, fotoId)}
            alt={`Foto ${indice + 1} do material`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </a>
      ))}
    </div>
  );
};

export default FotosDaColeta;
