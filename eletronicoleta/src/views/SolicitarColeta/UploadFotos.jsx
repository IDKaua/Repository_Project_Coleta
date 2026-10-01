import React, { useRef } from "react";
import { CARTAO_COLETA } from "./estilos";

/** Quantidade máxima de fotos aceitas por solicitação. */
const MAXIMO_DE_FOTOS = 3;

/**
 * Cartão "Anexar Fotos": permite anexar até três imagens do material.
 *
 * ATENÇÃO — funcionalidade incompleta: as fotos são escolhidas e exibidas
 * aqui, mas o envio da solicitação ainda não as manda para a API (o back-end
 * não tem rota de upload). A tela promete algo que não chega ao servidor.
 *
 * @param {Array}    fotos    Fotos já escolhidas ({ file, url }).
 * @param {Function} setFotos Atualiza a lista de fotos.
 */
const UploadFotos = ({ fotos, setFotos }) => {
  const referenciaDoArquivo = useRef(null);

  /** Acrescenta os arquivos escolhidos, respeitando o limite de três. */
  const handleFileChange = (evento) => {
    const arquivos = Array.from(evento.target.files);

    if (fotos.length + arquivos.length > MAXIMO_DE_FOTOS) {
      alert(`Máximo de ${MAXIMO_DE_FOTOS} fotos!`);
      return;
    }

    const novasFotos = arquivos.map((arquivo) => ({
      file: arquivo,
      url: URL.createObjectURL(arquivo),
    }));

    setFotos([...fotos, ...novasFotos]);

    // Limpa o campo para que escolher o mesmo arquivo de novo dispare o evento.
    evento.target.value = "";
  };

  /**
   * Remove uma foto da lista.
   * O stopPropagation evita que o clique no "x" abra o seletor de arquivos,
   * já que o botão fica dentro da área clicável da miniatura.
   */
  const removerFoto = (indice, evento) => {
    evento.stopPropagation();
    setFotos(fotos.filter((_, i) => i !== indice));
  };

  const abrirSeletor = () => referenciaDoArquivo.current.click();

  return (
    <section className={CARTAO_COLETA}>
      <div className="text-center">
        <i className="fas fa-camera text-[35px] text-[#4b5563]"></i>

        <h3 className="my-2.5 text-lg">Anexar Fotos</h3>

        <p className="my-2.5 text-sm text-[#666]">
          Anexe até {MAXIMO_DE_FOTOS} fotos do lixo eletrônico para ajudar na triagem
        </p>

        <input
          type="file"
          multiple
          accept="image/*"
          ref={referenciaDoArquivo}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Três espaços fixos: os vazios convidam ao clique, os preenchidos
          mostram a miniatura com o botão de remover. */}
      <div className="flex justify-center gap-[50px]">
        {Array.from({ length: MAXIMO_DE_FOTOS }, (_, indice) => (
          <div
            key={indice}
            onClick={abrirSeletor}
            className="relative flex h-[100px] w-[100px] cursor-pointer items-center justify-center
                       overflow-hidden rounded-lg border-2 border-dashed border-[#d1d5db]
                       bg-[#f9fafb] text-[#9ca3af] transition-all duration-200
                       hover:border-eco-600 hover:bg-eco-50 hover:text-eco-600"
          >
            {fotos[indice] ? (
              <div className="relative h-full w-full">
                <img
                  src={fotos[indice].url}
                  alt={`Foto ${indice + 1} do material`}
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={(evento) => removerFoto(indice, evento)}
                  aria-label={`Remover foto ${indice + 1}`}
                  className="absolute right-1 top-1 z-10 flex h-5 w-5 cursor-pointer
                             items-center justify-center rounded-full border-0 bg-[#ef4444]
                             text-xs font-bold text-white shadow-[0_2px_4px_rgba(0,0,0,0.2)]"
                >
                  ✕
                </button>
              </div>
            ) : (
              <i className="far fa-image text-2xl text-[#ccc]"></i>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default UploadFotos;
