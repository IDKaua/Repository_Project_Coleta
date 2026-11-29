package com.coleta.backend.security;

import org.springframework.http.ResponseCookie;

import java.time.Duration;

// Monta o cookie que carrega o token.
//
// httpOnly: o JavaScript da página NÃO consegue ler este cookie. É a diferença
// em relação a guardar o token no localStorage — se alguém conseguir injetar
// script na página, ainda assim não leva o token embora.
//
// SameSite=Lax: o navegador não envia este cookie em requisições que partem de
// outro site, o que bloqueia a maior parte dos ataques de CSRF.
public final class CookieDeSessao {

    private static final Duration VALIDADE = Duration.ofHours(8);

    private CookieDeSessao() {
    }

    public static ResponseCookie criar(String token, boolean conexaoSegura) {
        return base(ResponseCookie.from(JwtAuthenticationFilter.NOME_DO_COOKIE, token), conexaoSegura)
                .maxAge(VALIDADE)
                .build();
    }

    /** Cookie vazio e já vencido: é assim que o logout apaga o anterior. */
    public static ResponseCookie expirar(boolean conexaoSegura) {
        return base(ResponseCookie.from(JwtAuthenticationFilter.NOME_DO_COOKIE, ""), conexaoSegura)
                .maxAge(0)
                .build();
    }

    private static ResponseCookie.ResponseCookieBuilder base(ResponseCookie.ResponseCookieBuilder builder,
                                                             boolean conexaoSegura) {
        return builder
                .httpOnly(true)
                .path("/")
                .sameSite("Lax")
                // Secure só quando a conexão é HTTPS: marcado em http://localhost
                // o navegador descarta o cookie e ninguém consegue entrar.
                .secure(conexaoSegura);
    }
}
