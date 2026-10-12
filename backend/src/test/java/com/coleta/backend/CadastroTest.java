package com.coleta.backend;

import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

// O cadastro pela API de verdade, com o JSON que chega do navegador.
// Roda no H2, nunca no Neon.
//
// Sobe o servidor numa porta livre em vez de chamar o Service direto: o ataque
// acontece na conversão do JSON, e só uma requisição HTTP passa por ela.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CadastroTest {

    @LocalServerPort
    private int porta;

    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private final HttpClient http = HttpClient.newHttpClient();

    /* Mandar o "id" de outra pessoa no cadastro não pode mexer na conta dela.
     *
     * Antes a rota recebia a entidade Usuario inteira, e o save() do JPA, ao
     * ver um id preenchido, faz UPDATE em vez de INSERT: o "cadastro" trocava
     * o CPF e a senha da vítima pelos do atacante, que passava a entrar no
     * lugar dela. */
    @Test
    void idNoCadastroNaoSobrescreveContaDeOutraPessoa() throws Exception {
        Usuario vitima = new Usuario();
        vitima.setNome("Vítima");
        vitima.setDocumento("900.000.000-01");
        vitima.setTipoUsuario("MORADOR");
        vitima.setSenha(passwordEncoder.encode("senhaDaVitima"));
        vitima = usuarioRepository.save(vitima);

        cadastrar("""
                {"id": %d, "nome": "Atacante", "documento": "900.000.000-02",
                 "senha": "123456", "tipoUsuario": "MORADOR"}
                """.formatted(vitima.getId()));

        Usuario depois = usuarioRepository.findById(vitima.getId()).orElseThrow();
        assertEquals("Vítima", depois.getNome());
        assertEquals("900.000.000-01", depois.getDocumento());
        assertTrue(passwordEncoder.matches("senhaDaVitima", depois.getSenha()));
    }

    // O cadastro normal, com o mesmo JSON que a tela manda, continua funcionando
    @Test
    void cadastroNormalCriaContaNova() throws Exception {
        HttpResponse<String> resposta = cadastrar("""
                {"nome": "Maria", "email": "maria@email.com", "documento": "900.000.000-03",
                 "telefone": "(82) 99999-9999", "endereco": "Rua A, 1", "cep": "57000-000",
                 "complemento": "Casa", "cidade": "Maceió", "estado": "AL",
                 "senha": "123456", "tipoUsuario": "MORADOR"}
                """);

        assertEquals(200, resposta.statusCode());

        Usuario salvo = usuarioRepository.findByDocumento("900.000.000-03").orElseThrow();
        assertEquals("Maria", salvo.getNome());
        assertEquals("MORADOR", salvo.getTipoUsuario());
        assertEquals("Maceió", salvo.getCidade());
        assertTrue(passwordEncoder.matches("123456", salvo.getSenha()));
    }

    // Ninguém se cadastra como coletor: quem dá esse perfil é a cooperativa
    @Test
    void cadastroNaoDeixaEscolherPerfilDeColetor() throws Exception {
        cadastrar("""
                {"nome": "Esperto", "documento": "900.000.000-04",
                 "senha": "123456", "tipoUsuario": "COLETOR"}
                """);

        Usuario salvo = usuarioRepository.findByDocumento("900.000.000-04").orElseThrow();
        assertNotEquals("COLETOR", salvo.getTipoUsuario());
    }

    private HttpResponse<String> cadastrar(String json) throws Exception {
        HttpRequest requisicao = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + porta + "/api/usuarios/cadastrar"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

        return http.send(requisicao, HttpResponse.BodyHandlers.ofString());
    }
}
