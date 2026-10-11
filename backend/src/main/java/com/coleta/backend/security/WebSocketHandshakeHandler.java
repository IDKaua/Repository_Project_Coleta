package com.coleta.backend.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.http.Cookie;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.support.DefaultHandshakeHandler;

import java.security.Principal;
import java.util.Map;

/* Autentica a conexão do rastreio em tempo real.
 *
 * O aperto de mão do SockJS é uma requisição HTTP comum, então ela carrega o
 * mesmo cookie do resto do sistema. Aqui ele é lido e validado: quem não tiver
 * token válido conecta sem identidade, e o RastreioController recusa.
 *
 * Sem isto, qualquer pessoa publicava coordenada e fazia o caminhão aparecer
 * onde quisesse na tela do morador. */
@Component
public class WebSocketHandshakeHandler extends DefaultHandshakeHandler {

    private final JwtService jwtService;

    public WebSocketHandshakeHandler(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected Principal determineUser(ServerHttpRequest requisicao,
                                      WebSocketHandler handler,
                                      Map<String, Object> atributos) {

        if (!(requisicao instanceof ServletServerHttpRequest requisicaoHttp)) {
            return null;
        }

        Cookie[] cookies = requisicaoHttp.getServletRequest().getCookies();
        if (cookies == null) {
            return null;
        }

        for (Cookie cookie : cookies) {
            if (!JwtAuthenticationFilter.NOME_DO_COOKIE.equals(cookie.getName())) {
                continue;
            }

            Claims dados = jwtService.lerToken(cookie.getValue());
            if (dados == null) {
                return null;
            }

            return new UsuarioPrincipal(new UsuarioAutenticado(
                    Long.valueOf(dados.getSubject()),
                    dados.get("tipo", String.class),
                    dados.get("nome", String.class)));
        }

        return null;
    }
}
