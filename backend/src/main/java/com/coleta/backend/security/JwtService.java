package com.coleta.backend.security;

import com.coleta.backend.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

// Cria e confere o token que identifica o usuário a cada requisição.
//
// O token é assinado com uma chave secreta que só o servidor conhece. Qualquer
// um pode LER o conteúdo dele, então nunca colocamos senha ali dentro — o que
// ninguém consegue é FORJAR um token válido sem a chave.
@Service
public class JwtService {

    // Quanto tempo o login dura antes de precisar entrar de novo
    private static final long VALIDADE_EM_HORAS = 8;

    private final SecretKey chave;

    public JwtService(@Value("${app.jwt.secret}") String segredo) {
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
    }

    public String gerarToken(Usuario usuario) {
        Instant agora = Instant.now();

        return Jwts.builder()
                .subject(String.valueOf(usuario.getId()))
                .claim("tipo", usuario.getTipoUsuario())
                .claim("nome", usuario.getNome())
                .issuedAt(Date.from(agora))
                .expiration(Date.from(agora.plusSeconds(VALIDADE_EM_HORAS * 3600)))
                .signWith(chave)
                .compact();
    }

    /**
     * Confere a assinatura e a validade do token.
     * Devolve null se o token for inválido, expirado ou adulterado — nunca
     * lança, porque requisição sem token é caso normal, não erro.
     */
    public Claims lerToken(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(chave)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (Exception e) {
            return null;
        }
    }
}
