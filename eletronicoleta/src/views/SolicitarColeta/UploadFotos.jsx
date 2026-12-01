import React, { useRef } from "react";
import { CARTAO_COLETA } from "./estilos";

const MAXIMO_DE_FOTOS = 3;

const UploadFotos = ({ fotos, setFotos }) => {
  const referenciaDoArquivo = useRef(null);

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
    evento.target.value = "";
  };

  const removerFoto = (indice, evento) => {
    evento.stopPropagation();
    setFotos(fotos.filter((_, i) => i !== indice));
  };

  const abrirSeletor = () => referenciaDoArquivo.current.click();

  return (
    <section className={CARTAO_COLETA}>
      <div className="text-center">
        <i className="fas fa-camera text-[35px] text-[#4b5563]" aria-hidden="true"></i>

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
                             text-[10px] font-bold text-white shadow-[0_2px_4px_rgba(0,0,0,0.2)]"
                >
                  <i className="fas fa-times" aria-hidden="true"></i>
                </button>
              </div>
            ) : (
              <i className="far fa-image text-2xl text-[#ccc]" aria-hidden="true"></i>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default UploadFotos;