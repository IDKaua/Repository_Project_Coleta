package com.coleta.backend.controller;

import com.coleta.backend.model.Coletor;
import com.coleta.backend.service.CooperativaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cooperativas")
@CrossOrigin(origins = "*")
public class CooperativaController {

    @Autowired
    private CooperativaService cooperativaService;

    // Rota para cadastrar um coletor na cooperativa
    @PostMapping("/{idCoop}/cadastrar-coletor")
    public ResponseEntity<?> cadastrarColetor(@PathVariable Long idCoop, @RequestBody Coletor novoColetor) {
        Coletor salvo = cooperativaService.cadastrarColetor(idCoop, novoColetor);

        return ResponseEntity.ok("Coletor " + salvo.getNome() + " cadastrado com sucesso!");
    }

    // 2. Rota para a Cooperativa ver a lista de todos os SEUS coletores
    @GetMapping("/{idCoop}/meus-coletores")
    public ResponseEntity<List<Coletor>> listarMeusColetores(@PathVariable Long idCoop) {
        return ResponseEntity.ok(cooperativaService.listarColetores(idCoop));
    }
}
