package com.coleta.backend.controller;

import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/cooperativas")
@CrossOrigin(origins = "*")
public class CooperativaController {

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @PersistenceContext
    private EntityManager entityManager;

    private String formatarCpf(String digitos) {
        if (digitos == null || digitos.length() != 11) return digitos;
        return digitos.replaceFirst("(\\d{3})(\\d{3})(\\d{3})(\\d{2})", "$1.$2.$3-$4");
    }

    private boolean documentoJaExiste(String documento) {
        if (documento == null || documento.isBlank()) return false;
        if (usuarioRepository.existsByDocumento(documento)) return true;

        String apenasDigitos = documento.replaceAll("\\D", "");
        if (!apenasDigitos.isEmpty() && usuarioRepository.existsByDocumento(apenasDigitos)) return true;

        if (apenasDigitos.length() == 11) {
            return usuarioRepository.existsByDocumento(formatarCpf(apenasDigitos));
        }
        return false;
    }

    // Rota para cadastrar um coletor na cooperativa
    @PostMapping("/{idCoop}/cadastrar-coletor")
    @Transactional
    public ResponseEntity<?> cadastrarColetor(@PathVariable Long idCoop, @RequestBody Coletor novoColetor) {

        Optional<Cooperativa> coopOpt = cooperativaRepository.findById(idCoop);

        if (coopOpt.isEmpty()) {
            Optional<Usuario> userOpt = usuarioRepository.findById(idCoop);

            if (userOpt.isPresent() && "COOPERATIVA".equals(userOpt.get().getTipoUsuario())) {
                entityManager.createNativeQuery("INSERT INTO cooperativa (id) VALUES (:id)")
                        .setParameter("id", idCoop)
                        .executeUpdate();
                entityManager.flush();
                entityManager.clear();

                coopOpt = cooperativaRepository.findById(idCoop);
            }
        }

        if (coopOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Erro: Cooperativa com ID " + idCoop + " não encontrada no sistema.");
        }

        if (documentoJaExiste(novoColetor.getDocumento())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("CPF já cadastrado no sistema!");
        }

        if (novoColetor.getEmail() != null && usuarioRepository.existsByEmail(novoColetor.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("E-mail já cadastrado no sistema!");
        }

        try {
            novoColetor.setCooperativa(coopOpt.get());
            novoColetor.setTipoUsuario("COLETOR");
            Coletor salvo = coletorRepository.save(novoColetor);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Coletor " + salvo.getNome() + " cadastrado com sucesso!");
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Já existe um usuário cadastrado com este CPF ou e-mail!");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Erro ao salvar coletor. Verifique os dados informados.");
        }
    }

    // Rota para a Cooperativa ver a lista de todos os seus coletores
    @GetMapping("/{idCoop}/meus-coletores")
    public ResponseEntity<List<Coletor>> listarMeusColetores(@PathVariable Long idCoop) {
        List<Coletor> lista = coletorRepository.findByCooperativaId(idCoop);
        return ResponseEntity.ok(lista);
    }
}