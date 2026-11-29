/* ==========================================================================
   Redução de imagens antes do envio
   --------------------------------------------------------------------------
   Foto de celular passa fácil de 4 MB e 4000 pixels de largura. Para a
   cooperativa ver o material, ou para um avatar de 35 pixels no cabeçalho,
   1280 pixels sobram. Reduzir aqui, no navegador, deixa o envio rápido no 4G
   e o banco (que guarda as imagens) bem menor: cada foto cai para algo entre
   100 e 300 KB.
   ========================================================================== */

/** Maior lado da imagem depois de reduzida, em pixels. */
const LADO_MAXIMO = 1280;

/** Qualidade do JPEG gerado (0 a 1). Abaixo de 0,8 começam a aparecer borrões. */
const QUALIDADE = 0.82;

/**
 * Devolve uma versão menor da imagem, em JPEG.
 *
 * Se algo der errado (formato que o navegador não abre, como o HEIC do
 * iPhone em alguns navegadores), devolve o arquivo original: o back-end
 * confere o formato e responde com uma mensagem clara se não aceitar.
 *
 * @param {File} arquivo Imagem escolhida pela pessoa.
 * @returns {Promise<File>} A imagem reduzida, ou a original.
 */
export async function reduzirImagem(arquivo) {
  try {
    const bitmap = await createImageBitmap(arquivo);

    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const largura = Math.round(bitmap.width * escala);
    const altura = Math.round(bitmap.height * escala);

    const canvas = document.createElement("canvas");
    canvas.width = largura;
    canvas.height = altura;

    const contexto = canvas.getContext("2d");

    // JPEG não tem transparência: sem o fundo branco, um logotipo em PNG
    // transparente ficaria com fundo preto
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, largura, altura);
    contexto.drawImage(bitmap, 0, 0, largura, altura);
    bitmap.close?.();

    const blob = await new Promise((resolver) =>
      canvas.toBlob(resolver, "image/jpeg", QUALIDADE)
    );

    // Imagem que já era pequena pode crescer ao virar JPEG; aí fica a original
    if (!blob || blob.size >= arquivo.size) return arquivo;

    const nome = arquivo.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], nome, { type: "image/jpeg" });
  } catch (erro) {
    console.warn("Não foi possível reduzir a imagem; enviando a original.", erro);
    return arquivo;
  }
}
