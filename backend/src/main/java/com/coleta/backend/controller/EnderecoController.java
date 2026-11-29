package com.coleta.backend.controller;

import com.coleta.backend.dto.EnderecoRequest;
import com.coleta.backend.dto.EnderecoResponse;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.EnderecoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// "Meus Endereços". O dono vem do token, nunca da URL: cada um só lista, cria,
// altera e remove os próprios endereços.
@RestController
@RequestMapping("/api/enderecos")
public class EnderecoController {

    @Autowired
    private EnderecoService enderecoService;

    @GetMapping
    public List<EnderecoResponse> listar(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return enderecoService.listar(eu.id()).stream()
                .map(EnderecoResponse::de)
                .toList();
    }

    @PostMapping
    public ResponseEntity<EnderecoResponse> criar(@AuthenticationPrincipal UsuarioAutenticado eu,
                                                  @Valid @RequestBody EnderecoRequest dados) {
        return ResponseEntity.ok(EnderecoResponse.de(enderecoService.criar(eu.id(), dados)));
    }

    @PutMapping("/{enderecoId}")
    public ResponseEntity<EnderecoResponse> atualizar(@AuthenticationPrincipal UsuarioAutenticado eu,
                                                      @PathVariable Long enderecoId,
                                                      @Valid @RequestBody EnderecoRequest dados) {
        return ResponseEntity.ok(EnderecoResponse.de(enderecoService.atualizar(eu.id(), enderecoId, dados)));
    }

    @DeleteMapping("/{enderecoId}")
    public ResponseEntity<?> remover(@AuthenticationPrincipal UsuarioAutenticado eu,
                                     @PathVariable Long enderecoId) {
        enderecoService.remover(eu.id(), enderecoId);
        return ResponseEntity.ok("Endereço removido.");
    }
}
