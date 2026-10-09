package com.coleta.backend.controller;

import com.coleta.backend.model.Coleta;
import com.coleta.backend.service.ColetaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coletas")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowedHeaders = "*",
    methods = {
        RequestMethod.GET,
        RequestMethod.POST,
        RequestMethod.PUT,
        RequestMethod.DELETE,
        RequestMethod.OPTIONS
    }
)
public class ColetaController {

    @Autowired
    private ColetaService coletaService;

    @PostMapping("/solicitar/{usuarioId}")
    public ResponseEntity<?> solicitarColeta(@PathVariable Long usuarioId, @RequestBody Coleta coleta) {
        return ResponseEntity.ok(coletaService.solicitar(usuarioId, coleta));
    }

    // Rota para a Cooperativa atribuir um coletor à coleta! (Método PUT)
    @PutMapping("/atribuir/{coletaId}/{coletorId}")
    public ResponseEntity<?> atribuirColetor(@PathVariable Long coletaId, @PathVariable Long coletorId) {
        return ResponseEntity.ok(coletaService.atribuirColetor(coletaId, coletorId));
    }

    // Rota para a Cooperativa finalizar a coleta! (Método PUT)
    @PutMapping("/finalizar/{coletaId}")
    public ResponseEntity<?> finalizarColeta(@PathVariable Long coletaId) {
        coletaService.finalizar(coletaId);
        return ResponseEntity.ok("Sucesso! Coleta finalizada. O morador foi destravado!");
    }

    @GetMapping("/all")
    public List<Coleta> getAllColetas() {
        return coletaService.listarTodas();
    }

    @GetMapping("/coletor/{coletorId}/ativos")
    public List<Coleta> getColetasAtivasDoColetor(@PathVariable Long coletorId) {
        return coletaService.listarAtivasDoColetor(coletorId);
    }

    @DeleteMapping("/excluir/{coletaId}")
    public ResponseEntity<?> excluirColeta(@PathVariable Long coletaId) {
        coletaService.excluir(coletaId);
        return ResponseEntity.ok("Coleta excluída com sucesso!");
    }
}
