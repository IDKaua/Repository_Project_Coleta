package com.coleta.backend.controller;

import com.coleta.backend.dto.CadastrarColetorRequest;
import com.coleta.backend.dto.ColetorResponse;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.CooperativaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cooperativas")
public class CooperativaController {

    @Autowired
    private CooperativaService cooperativaService;

    @GetMapping("/buscar-candidato")
    public ResponseEntity<?> buscarCandidato(@RequestParam String documento) {
        Usuario encontrado = cooperativaService.buscarCandidato(documento);

        return ResponseEntity.ok(Map.of(
                "nome", encontrado.getNome() == null ? "" : encontrado.getNome(),
                "email", encontrado.getEmail() == null ? "" : encontrado.getEmail()));
    }

    @PostMapping("/cadastrar-coletor")
    public ResponseEntity<?> cadastrarColetor(@AuthenticationPrincipal UsuarioAutenticado eu,
                                              @Valid @RequestBody CadastrarColetorRequest dados) {
        Coletor salvo = cooperativaService.promoverAColetor(
                eu.id(), dados.documento(), dados.placaVeiculo());

        return ResponseEntity.ok("Coletor " + salvo.getNome() + " cadastrado com sucesso!");
    }

    @DeleteMapping("/coletores/{coletorId}")
    public ResponseEntity<?> removerColetor(@AuthenticationPrincipal UsuarioAutenticado eu,
                                            @PathVariable Long coletorId) {
        cooperativaService.removerDaEquipe(eu.id(), coletorId);

        return ResponseEntity.ok("Coletor removido da equipe.");
    }

    @GetMapping("/meus-coletores")
    public ResponseEntity<List<ColetorResponse>> listarMeusColetores(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return ResponseEntity.ok(cooperativaService.listarColetores(eu.id()).stream()
                .map(ColetorResponse::de)
                .toList());
    }
}