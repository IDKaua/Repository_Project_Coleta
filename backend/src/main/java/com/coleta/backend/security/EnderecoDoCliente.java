package com.coleta.backend.security;

import jakarta.servlet.http.HttpServletRequest;

/* Descobre o IP de quem fez a requisição, para os limites por IP.
 *
 * Não basta o getRemoteAddr(): o front chama a API pelo repasse do Vite, então
 * para o Java toda requisição vem de 127.0.0.1 — e todo mundo dividiria o
 * mesmo contador. O Vite (com `xfwd`) e o túnel do ngrok anotam o IP real no
 * cabeçalho X-Forwarded-For.
 *
 * Esse cabeçalho, porém, qualquer um escreve o que quiser. Por isso:
 *  - ele só é lido quando a conexão vem da própria máquina (o repasse);
 *  - é lido da DIREITA para a esquerda, pulando os endereços locais. Cada
 *    repasse acrescenta o IP que viu no fim da lista, então o último que não
 *    é local foi anotado por um repasse nosso, não pelo cliente. */
public final class EnderecoDoCliente {

    private EnderecoDoCliente() {}

    public static String de(HttpServletRequest requisicao) {
        String direto = requisicao.getRemoteAddr();
        if (!ehLocal(direto)) return direto;

        String encaminhado = requisicao.getHeader("X-Forwarded-For");
        if (encaminhado == null || encaminhado.isBlank()) return direto;

        String[] enderecos = encaminhado.split(",");
        for (int i = enderecos.length - 1; i >= 0; i--) {
            String endereco = enderecos[i].trim();
            if (!endereco.isEmpty() && !ehLocal(endereco)) return endereco;
        }

        return direto;
    }

    private static boolean ehLocal(String endereco) {
        return endereco.startsWith("127.")
                || endereco.equals("::1")
                || endereco.equals("0:0:0:0:0:0:0:1")
                || endereco.startsWith("::ffff:127.");
    }
}
