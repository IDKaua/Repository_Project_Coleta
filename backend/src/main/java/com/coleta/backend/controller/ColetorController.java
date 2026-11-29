package com.coleta.backend.controller;

import com.coleta.backend.dto.ColetorResponse;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.ColetorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequestMapping("/api/coletores")
public class ColetorController {

    @Autowired
    private ColetorService coletorService;

    // Os dados do próprio coletor e da empresa dele. Antes a rota era
    // /{id} e qualquer um lia o perfil de qualquer coletor.
    // Devolve ColetorResponse: a entidade levava a cooperativa inteira junto.
    @GetMapping("/eu")
    public ResponseEntity<?> verPerfil(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return coletorService.buscarPorId(eu.id())
                .map(coletor -> ResponseEntity.ok(ColetorResponse.de(coletor)))
                .orElse(ResponseEntity.notFound().build());
    }
}
