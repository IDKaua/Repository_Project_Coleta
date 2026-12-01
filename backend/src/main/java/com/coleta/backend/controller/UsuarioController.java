package com.coleta.backend.controller;

import com.coleta.backend.dto.AtualizarPerfilRequest;
import com.coleta.backend.dto.CadastroRequest;
import com.coleta.backend.dto.UsuarioResponse;
import com.coleta.backend.model.FotoPerfil;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.security.CookieDeSessao;
import com.coleta.backend.security.EnderecoDoCliente;
import com.coleta.backend.security.JwtService;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.FotoService;
import com.coleta.backend.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private FotoService fotoService;

    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrar(@Valid @RequestBody CadastroRequest dados, HttpServletRequest requisicao) {
        Usuario usuario = usuarioService.cadastrar(dados, EnderecoDoCliente.de(requisicao));
        return ResponseEntity.ok(UsuarioResponse.de(usuario));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais, HttpServletRequest requisicao) {
        Usuario usuario = usuarioService.autenticar(
                credenciais.get("documento"), credenciais.get("senha"), EnderecoDoCliente.de(requisicao));

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, criarCookie(usuario, requisicao).toString())
                .body(UsuarioResponse.de(usuario));
    }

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

    @PutMapping("/eu")
    public ResponseEntity<?> atualizarPerfil(@AuthenticationPrincipal UsuarioAutenticado eu,
                                             @Valid @RequestBody AtualizarPerfilRequest dados,
                                             HttpServletRequest requisicao) {
        Usuario usuario = usuarioService.atualizarPerfil(eu.id(), dados);

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, criarCookie(usuario, requisicao).toString())
                .body(UsuarioResponse.de(usuario));
    }

    @PutMapping(value = "/eu/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> trocarFoto(@AuthenticationPrincipal UsuarioAutenticado eu,
                                        @RequestParam("foto") MultipartFile foto) {
        return ResponseEntity.ok(UsuarioResponse.de(fotoService.trocarFotoDePerfil(eu.id(), foto)));
    }

    @GetMapping("/eu/foto")
    public ResponseEntity<byte[]> verFoto(@AuthenticationPrincipal UsuarioAutenticado eu) {
        FotoPerfil foto = fotoService.buscarFotoDePerfil(eu.id());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(foto.getTipo()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePrivate())
                .body(foto.getConteudo());
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest requisicao) {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, CookieDeSessao.expirar(requisicao.isSecure()).toString())
                .body("Sessão encerrada.");
    }

    private ResponseCookie criarCookie(Usuario usuario, HttpServletRequest requisicao) {
        return CookieDeSessao.criar(jwtService.gerarToken(usuario), requisicao.isSecure());
    }
}