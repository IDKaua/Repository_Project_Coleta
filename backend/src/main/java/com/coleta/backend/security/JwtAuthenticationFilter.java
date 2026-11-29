package com.coleta.backend.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

// Roda antes de cada requisição: procura o token no cookie e, se for válido,
// diz ao Spring quem está falando.
//
// Requisição sem token NÃO é barrada aqui — ela segue adiante sem identidade, e
// quem decide se aquilo exige login é o SecurityConfig. Assim as rotas públicas
// (cadastro, login) continuam funcionando.
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    public static final String NOME_DO_COOKIE = "ecotech_token";

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest requisicao,
                                    @NonNull HttpServletResponse resposta,
                                    @NonNull FilterChain proximo) throws ServletException, IOException {

        String token = lerCookie(requisicao);

        if (token != null) {
            Claims dados = jwtService.lerToken(token);

            if (dados != null) {
                UsuarioAutenticado usuario = new UsuarioAutenticado(
                        Long.valueOf(dados.getSubject()),
                        dados.get("tipo", String.class),
                        dados.get("nome", String.class));

                // O "ROLE_" na frente é o que o Spring espera em hasRole(...)
                var autenticacao = new UsernamePasswordAuthenticationToken(
                        usuario, null, List.of(new SimpleGrantedAuthority("ROLE_" + usuario.tipo())));

                SecurityContextHolder.getContext().setAuthentication(autenticacao);
            }
        }

        proximo.doFilter(requisicao, resposta);
    }

    private String lerCookie(HttpServletRequest requisicao) {
        Cookie[] cookies = requisicao.getCookies();
        if (cookies == null) return null;

        for (Cookie cookie : cookies) {
            if (NOME_DO_COOKIE.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }

        return null;
    }
}
