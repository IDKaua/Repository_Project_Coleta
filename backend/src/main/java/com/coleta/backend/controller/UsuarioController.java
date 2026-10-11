package com.coleta.backend.controller;

import com.coleta.backend.model.Coletor;
import com.coleta.backend.security.CookieDeSessao;
import com.coleta.backend.security.JwtService;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import com.coleta.backend.model.Usuario;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private JwtService jwtService;

    // Rota 1: O Cadastro Inteligente (Separa Morador e Cooperativa)
    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrar(@RequestBody Usuario dados) {
        return ResponseEntity.ok(usuarioService.cadastrar(dados));
    }

    // Rota 2: A Mágica do Login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais, HttpServletRequest requisicao) {
        Usuario usuario = usuarioService.autenticar(credenciais.get("documento"), credenciais.get("senha"));

        /* O token vai em cookie httpOnly, não no corpo da resposta: assim o
           JavaScript da página nunca encosta nele. O corpo continua trazendo o
           usuário porque as telas precisam do nome e do tipo — e a senha não
           vai junto, que o campo é WRITE_ONLY na entidade. */
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, criarCookie(usuario, requisicao).toString())
                .body(usuario);
    }

    // Quem está logado. O front chama ao abrir a página, já que não consegue
    // ler o cookie para descobrir isso sozinho.
    @GetMapping("/eu")
    public ResponseEntity<?> quemSouEu(@AuthenticationPrincipal UsuarioAutenticado autenticado) {
        if (autenticado == null) {
            return ResponseEntity.status(401).body("Ninguém logado.");
        }

        return ResponseEntity.ok(Map.of(
                "id", autenticado.id(),
                "nome", autenticado.nome() == null ? "" : autenticado.nome(),
                "tipoUsuario", autenticado.tipo()));
    }

    // Apaga o cookie. Sem sessão no servidor, sair é só isso.
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest requisicao) {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, CookieDeSessao.expirar(requisicao.isSecure()).toString())
                .body("Sessão encerrada.");
    }

    // Rota 3: Login do Coletor (apenas CPF, sem senha)
    @PostMapping("/login-coletor")
    public ResponseEntity<?> loginColetor(@RequestBody Map<String, String> credenciais, HttpServletRequest requisicao) {
        Coletor coletor = usuarioService.autenticarColetor(credenciais.get("documento"));

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, criarCookie(coletor, requisicao).toString())
                .body(coletor);
    }

    // Rota 4: A rota administrativa (Cooperativa cadastra Coletor)
    @PostMapping("/cooperativa/{idCoo}/cadastrar-coletor")
    public ResponseEntity<?> cadastrarFuncionario(@PathVariable Long idCoo, @RequestBody Coletor novoColetor) {
        Coletor salvo = usuarioService.cadastrarFuncionario(idCoo, novoColetor);

        return ResponseEntity.ok("Coletor cadastrado com sucesso pela empresa " + salvo.getCooperativa().getNome());
    }

    /* O cookie só leva a marca "Secure" quando a conexão é HTTPS. Em
       http://localhost o navegador descartaria um cookie Secure, e ninguém
       conseguiria entrar durante o desenvolvimento. */
    private ResponseCookie criarCookie(Usuario usuario, HttpServletRequest requisicao) {
        return CookieDeSessao.criar(jwtService.gerarToken(usuario), requisicao.isSecure());
    }
}
