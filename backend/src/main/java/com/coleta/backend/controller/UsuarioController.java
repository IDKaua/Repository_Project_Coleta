package com.coleta.backend.controller;

import com.coleta.backend.dto.CadastroRequest;
import com.coleta.backend.dto.UsuarioResponse;
import com.coleta.backend.security.CookieDeSessao;
import com.coleta.backend.security.EnderecoDoCliente;
import com.coleta.backend.security.JwtService;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.UsuarioService;
import jakarta.validation.Valid;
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
    // Recebe o CadastroRequest, e não a entidade: um "id" no JSON não tem onde cair
    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrar(@Valid @RequestBody CadastroRequest dados, HttpServletRequest requisicao) {
        Usuario usuario = usuarioService.cadastrar(dados, EnderecoDoCliente.de(requisicao));
        return ResponseEntity.ok(UsuarioResponse.de(usuario));
    }

    // Rota 2: A Mágica do Login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais, HttpServletRequest requisicao) {
        Usuario usuario = usuarioService.autenticar(
                credenciais.get("documento"), credenciais.get("senha"), EnderecoDoCliente.de(requisicao));

        /* O token vai em cookie httpOnly, não no corpo da resposta: assim o
           JavaScript da página nunca encosta nele. O corpo continua trazendo o
           usuário porque as telas precisam do nome e do tipo. Vai como
           UsuarioResponse: no login de um coletor, a entidade levava junto a
           cooperativa inteira. */
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, criarCookie(usuario, requisicao).toString())
                .body(UsuarioResponse.de(usuario));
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

    /* O cookie só leva a marca "Secure" quando a conexão é HTTPS. Em
       http://localhost o navegador descartaria um cookie Secure, e ninguém
       conseguiria entrar durante o desenvolvimento. */
    private ResponseCookie criarCookie(Usuario usuario, HttpServletRequest requisicao) {
        return CookieDeSessao.criar(jwtService.gerarToken(usuario), requisicao.isSecure());
    }
}
