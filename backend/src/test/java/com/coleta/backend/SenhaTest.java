package com.coleta.backend;

import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.UsuarioRepository;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Roda no H2, nunca no Neon. A configuração está em src/test/resources/application.properties.
@SpringBootTest
class SenhaTest {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // O mesmo ObjectMapper que a API usa para montar as respostas
    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void senhaNaoFicaNoBancoComoFoiDigitada() {
        Usuario usuario = new Usuario();
        usuario.setNome("Teste");
        usuario.setDocumento("11122233344");
        usuario.setTipoUsuario("MORADOR");
        usuario.setSenha(passwordEncoder.encode("123456"));

        usuarioRepository.save(usuario);

        Optional<Usuario> salvo = usuarioRepository.findByDocumento("11122233344");
        assertTrue(salvo.isPresent());

        // O que está gravado tem que ser o hash, não a senha
        assertNotEquals("123456", salvo.get().getSenha());
        assertTrue(salvo.get().getSenha().startsWith("$2"));

        // E o login tem que continuar funcionando com a senha original
        assertTrue(passwordEncoder.matches("123456", salvo.get().getSenha()));
    }

    @Test
    void jsonDeRespostaNaoLevaASenha() {
        Usuario usuario = new Usuario();
        usuario.setNome("Teste");
        usuario.setSenha("segredo");

        String json = objectMapper.writeValueAsString(usuario);

        // Era assim que o /coletas/all entregava a senha de todo mundo
        assertFalse(json.contains("senha"));
        assertFalse(json.contains("segredo"));
    }
}
