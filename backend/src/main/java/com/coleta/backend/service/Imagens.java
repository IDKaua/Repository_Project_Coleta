package com.coleta.backend.service;

import com.coleta.backend.exception.BusinessRuleException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

// Confere se um arquivo enviado é mesmo uma imagem antes de ir para o banco.
//
// O tipo é descoberto pelos primeiros bytes do arquivo, e NÃO pelo nome nem
// pelo Content-Type que o navegador declarou: os dois são escritos por quem
// envia e mentem à vontade. Um HTML renomeado para foto.jpg, servido de volta
// como imagem, é o começo de um ataque.
//
// SVG fica de fora de propósito: é texto, pode carregar script.
public final class Imagens {

    // Folgado para uma foto de celular. A tela já reduz antes de enviar, então
    // na prática chegam bem menos; o limite é para quem chama a API direto.
    public static final long TAMANHO_MAXIMO = 5 * 1024 * 1024;

    /** Os bytes conferidos e o tipo real deles. */
    public record Imagem(byte[] conteudo, String tipo) {
    }

    private Imagens() {
    }

    public static Imagem ler(MultipartFile arquivo) {
        if (arquivo == null || arquivo.isEmpty()) {
            throw new BusinessRuleException("Nenhuma imagem foi enviada.");
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new BusinessRuleException("A imagem passa de 5 MB. Escolha uma foto menor.");
        }

        byte[] conteudo;
        try {
            conteudo = arquivo.getBytes();
        } catch (IOException e) {
            throw new BusinessRuleException("Não foi possível ler a imagem enviada.");
        }

        String tipo = tipoPelosBytes(conteudo);
        if (tipo == null) {
            throw new BusinessRuleException("Formato não aceito. Envie uma foto em JPG, PNG ou WebP.");
        }

        return new Imagem(conteudo, tipo);
    }

    /* A "assinatura" que todo arquivo de cada formato traz no começo. */
    private static String tipoPelosBytes(byte[] b) {
        if (comeca(b, 0xFF, 0xD8, 0xFF)) return "image/jpeg";
        if (comeca(b, 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A)) return "image/png";

        // WebP: "RIFF", 4 bytes de tamanho, e "WEBP"
        if (b.length >= 12 && comeca(b, 'R', 'I', 'F', 'F')
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "image/webp";
        }

        return null;
    }

    private static boolean comeca(byte[] b, int... assinatura) {
        if (b.length < assinatura.length) return false;

        for (int i = 0; i < assinatura.length; i++) {
            if ((b[i] & 0xFF) != assinatura[i]) return false;
        }
        return true;
    }
}
