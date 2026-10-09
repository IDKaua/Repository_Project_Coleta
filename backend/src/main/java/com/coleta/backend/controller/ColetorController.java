package com.coleta.backend.controller;

import com.coleta.backend.service.ColetorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coletores")
@CrossOrigin(origins = "*")
public class ColetorController {

    @Autowired
    private ColetorService coletorService;

    // Rota para o coletor ver os dados dele e de qual empresa ele é
    @GetMapping("/{id}")
    public ResponseEntity<?> verPerfil(@PathVariable Long id) {
        return coletorService.buscarPorId(id)
                .map(coletor -> ResponseEntity.ok(coletor))
                .orElse(ResponseEntity.notFound().build());
    }
}
