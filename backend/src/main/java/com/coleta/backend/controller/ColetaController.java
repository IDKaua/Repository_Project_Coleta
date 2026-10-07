package com.coleta.backend.controller;

import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import com.coleta.backend.repository.ColetorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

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
    private ColetaRepository coletaRepository;

    // Adicionamos o repositório de usuários aqui!
    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    @PostMapping("/solicitar/{usuarioId}")
    public ResponseEntity<?> solicitarColeta(@PathVariable Long usuarioId, @RequestBody Coleta coleta) {
        
        Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);

        if (usuarioOpt.isPresent()) {
            Usuario morador = usuarioOpt.get();

            // A trava de segurança!
            boolean temColetaEmAndamento = coletaRepository.existsByMoradorAndStatusNot(morador, "COLETADO");

            if (temColetaEmAndamento) {
                return ResponseEntity.status(400).body("Erro: Você já possui uma coleta em andamento. Aguarde a finalização para solicitar outra.");
            }

            coleta.setMorador(morador);
            coleta.setStatus("PENDENTE"); 

            Coleta coletaSalva = coletaRepository.save(coleta);
            return ResponseEntity.ok(coletaSalva);
        }

        return ResponseEntity.status(404).body("Erro: Morador não encontrado!");
    }
    
    // Rota para a Cooperativa atribuir um coletor à coleta! (Método PUT)
    @PutMapping("/atribuir/{coletaId}/{coletorId}")
    public ResponseEntity<?> atribuirColetor(@PathVariable Long coletaId, @PathVariable Long coletorId) {
        Optional<Coleta> coletaOpt = coletaRepository.findById(coletaId);
        if (coletaOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Erro: Coleta não encontrada!");
        }

        // Antes, se o id não existisse, a gente criava um coletor fictício aqui para os testes.
        // Isso acabou criando gente de verdade no banco, com CPF e senha que estão no código!
        Optional<Coletor> coletorOpt = coletorRepository.findById(coletorId);

        if (coletorOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Erro: Coletor " + coletorId + " não encontrado!");
        }

        Coletor coletor = coletorOpt.get();

        Coleta coleta = coletaOpt.get();
        coleta.setColetor(coletor);
        coleta.setStatus("EM ANDAMENTO");

        Coleta coletaSalva = coletaRepository.save(coleta);
        return ResponseEntity.ok(coletaSalva);
    }
    
    // Rota para a Cooperativa finalizar a coleta! (Método PUT)
    @PutMapping("/finalizar/{coletaId}")
    public ResponseEntity<?> finalizarColeta(@PathVariable Long coletaId) {
        
        // 1. Procura a coleta pelo ID dela
        Optional<Coleta> coletaOpt = coletaRepository.findById(coletaId);

        if (coletaOpt.isPresent()) {
            Coleta coleta = coletaOpt.get();
            
            // 2. Muda o status para COLETADO
            coleta.setStatus("COLETADO");
            coletaRepository.save(coleta);
            
            return ResponseEntity.ok("Sucesso! Coleta finalizada. O morador foi destravado!");
        }

        return ResponseEntity.status(404).body("Erro: Coleta não encontrada!");
    }

    @GetMapping("/all")
    public List<Coleta> getAllColetas() {
        return coletaRepository.findAll();
    }

    @GetMapping("/coletor/{coletorId}/ativos")
    public List<Coleta> getColetasAtivasDoColetor(@PathVariable Long coletorId) {
        return coletaRepository.findByColetorIdAndStatusNot(coletorId, "COLETADO");
    }
    @DeleteMapping("/excluir/{coletaId}")
    public ResponseEntity<?> excluirColeta(@PathVariable Long coletaId) {

    try {
        Optional<Coleta> coletaOpt = coletaRepository.findById(coletaId);

        if (coletaOpt.isEmpty()) {
            return ResponseEntity.status(404)
                    .body("Coleta não encontrada!");
        }

        coletaRepository.deleteById(coletaId);

        return ResponseEntity.ok("Coleta excluída com sucesso!");

    } catch (Exception e) {
        e.printStackTrace();

        return ResponseEntity.status(500)
                .body("Erro ao excluir: " + e.getMessage());
    }
}
}