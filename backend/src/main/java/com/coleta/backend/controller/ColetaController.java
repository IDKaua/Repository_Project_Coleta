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
    @PutMapping("/atribuir/{coletaId}/{coletorId}/{cooperativaId}")
    public ResponseEntity<?> atribuirColetor(@PathVariable Long coletaId, @PathVariable Long coletorId,
                                             @PathVariable Long cooperativaId) {
        return ResponseEntity.ok(coletaService.atribuirColetor(coletaId, coletorId, cooperativaId));
    }

    // Rota para a Cooperativa finalizar a coleta! (Método PUT)
    // O usuarioId identifica quem está finalizando: cooperativa, coletor ou morador
    @PutMapping("/finalizar/{coletaId}/{usuarioId}")
    public ResponseEntity<?> finalizarColeta(@PathVariable Long coletaId, @PathVariable Long usuarioId) {
        coletaService.finalizar(coletaId, usuarioId);
        return ResponseEntity.ok("Sucesso! Coleta finalizada. O morador foi destravado!");
    }

    @GetMapping("/all")
    public List<Coleta> getAllColetas() {
        return coletaService.listarTodas();
    }

    // O mural da cooperativa: coletas sem dono que ela ainda não recusou
    @GetMapping("/disponiveis/{cooperativaId}")
    public List<Coleta> getDisponiveis(@PathVariable Long cooperativaId) {
        return coletaService.listarDisponiveisPara(cooperativaId);
    }

    // As coletas que já são desta cooperativa
    @GetMapping("/cooperativa/{cooperativaId}")
    public List<Coleta> getDaCooperativa(@PathVariable Long cooperativaId) {
        return coletaService.listarDaCooperativa(cooperativaId);
    }

    @GetMapping("/recusadas/{cooperativaId}")
    public List<Coleta> getRecusadas(@PathVariable Long cooperativaId) {
        return coletaService.listarRecusadasPor(cooperativaId);
    }

    // Quem chamar primeiro leva. Quem chegar depois recebe 400 com o motivo.
    @PutMapping("/aceitar/{coletaId}/{cooperativaId}")
    public ResponseEntity<?> aceitarColeta(@PathVariable Long coletaId, @PathVariable Long cooperativaId) {
        return ResponseEntity.ok(coletaService.aceitar(coletaId, cooperativaId));
    }

    @PutMapping("/recusar/{coletaId}/{cooperativaId}")
    public ResponseEntity<?> recusarColeta(@PathVariable Long coletaId, @PathVariable Long cooperativaId) {
        coletaService.recusar(coletaId, cooperativaId);
        return ResponseEntity.ok("Coleta recusada.");
    }

    @DeleteMapping("/recusar/{coletaId}/{cooperativaId}")
    public ResponseEntity<?> desfazerRecusa(@PathVariable Long coletaId, @PathVariable Long cooperativaId) {
        coletaService.desfazerRecusa(coletaId, cooperativaId);
        return ResponseEntity.ok("Coleta devolvida ao mural.");
    }

    @GetMapping("/coletor/{coletorId}/ativos")
    public List<Coleta> getColetasAtivasDoColetor(@PathVariable Long coletorId) {
        return coletaService.listarAtivasDoColetor(coletorId);
    }

    @DeleteMapping("/excluir/{coletaId}/{cooperativaId}")
    public ResponseEntity<?> excluirColeta(@PathVariable Long coletaId, @PathVariable Long cooperativaId) {
        coletaService.excluir(coletaId, cooperativaId);
        return ResponseEntity.ok("Coleta excluída com sucesso!");
    }
}
