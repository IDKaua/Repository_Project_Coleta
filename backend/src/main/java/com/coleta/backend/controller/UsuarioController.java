package com.coleta.backend.controller;

import com.coleta.backend.model.Coletor;
import com.coleta.backend.service.UsuarioService;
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

    // Rota 1: O Cadastro Inteligente (Separa Morador e Cooperativa)
    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrar(@RequestBody Usuario dados) {
        return ResponseEntity.ok(usuarioService.cadastrar(dados));
    }

    // Rota 2: A Mágica do Login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais) {
        Usuario usuario = usuarioService.autenticar(credenciais.get("documento"), credenciais.get("senha"));

        // A senha não vai junto na resposta: o campo é WRITE_ONLY na entidade
        return ResponseEntity.ok(usuario);
    }

    // Rota 3: Login do Coletor (apenas CPF, sem senha)
    @PostMapping("/login-coletor")
    public ResponseEntity<?> loginColetor(@RequestBody Map<String, String> credenciais) {
        return ResponseEntity.ok(usuarioService.autenticarColetor(credenciais.get("documento")));
    }

    // Rota 4: A rota administrativa (Cooperativa cadastra Coletor)
    @PostMapping("/cooperativa/{idCoo}/cadastrar-coletor")
    public ResponseEntity<?> cadastrarFuncionario(@PathVariable Long idCoo, @RequestBody Coletor novoColetor) {
        Coletor salvo = usuarioService.cadastrarFuncionario(idCoo, novoColetor);

        return ResponseEntity.ok("Coletor cadastrado com sucesso pela empresa " + salvo.getCooperativa().getNome());
    }
}
