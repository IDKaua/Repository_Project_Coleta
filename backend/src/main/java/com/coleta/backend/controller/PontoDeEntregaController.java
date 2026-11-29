package com.coleta.backend.controller;

import com.coleta.backend.dto.MapaResponse;
import com.coleta.backend.dto.PontoDeEntregaRequest;
import com.coleta.backend.dto.PontoDeEntregaResponse;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.PontoDeEntregaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/* Pontos de entrega e o mapa operacional.
 *
 * As rotas /api/cooperativas/** só aceitam cooperativa (SecurityConfig), e a
 * dona do ponto vem sempre do token. O /api/mapa vale para qualquer pessoa
 * logada; o que cada uma vê é decidido no PontoDeEntregaService. */
@RestController
public class PontoDeEntregaController {

    @Autowired
    private PontoDeEntregaService pontoService;

    @GetMapping("/api/mapa")
    public MapaResponse mapa(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return pontoService.mapaPara(eu);
    }

    @GetMapping("/api/cooperativas/pontos-entrega")
    public List<PontoDeEntregaResponse> meusPontos(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return pontoService.listarDa(eu.id()).stream().map(PontoDeEntregaResponse::de).toList();
    }

    @PostMapping("/api/cooperativas/pontos-entrega")
    public PontoDeEntregaResponse cadastrar(@AuthenticationPrincipal UsuarioAutenticado eu,
                                            @Valid @RequestBody PontoDeEntregaRequest dados) {
        return PontoDeEntregaResponse.de(pontoService.cadastrar(eu.id(), dados));
    }

    @PutMapping("/api/cooperativas/pontos-entrega/{pontoId}")
    public PontoDeEntregaResponse atualizar(@AuthenticationPrincipal UsuarioAutenticado eu,
                                            @PathVariable Long pontoId,
                                            @Valid @RequestBody PontoDeEntregaRequest dados) {
        return PontoDeEntregaResponse.de(pontoService.atualizar(eu.id(), pontoId, dados));
    }

    @DeleteMapping("/api/cooperativas/pontos-entrega/{pontoId}")
    public ResponseEntity<?> excluir(@AuthenticationPrincipal UsuarioAutenticado eu,
                                     @PathVariable Long pontoId) {
        pontoService.excluir(eu.id(), pontoId);
        return ResponseEntity.ok("Ponto de entrega excluído.");
    }
}
