package com.coleta.backend.controller;

import com.coleta.backend.dto.CadastrarColetorRequest;
import com.coleta.backend.dto.ColetorResponse;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.CooperativaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// A cooperativa vem do token: ninguém cadastra coletor na equipe alheia.
@RestController
@RequestMapping("/api/cooperativas")
public class CooperativaController {

    @Autowired
    private CooperativaService cooperativaService;

    /* Passo 1: a cooperativa digita o CPF e confere se achou a pessoa certa.
       Devolve só nome e e-mail — o suficiente para ela confirmar. */
    @GetMapping("/buscar-candidato")
    public ResponseEntity<?> buscarCandidato(@RequestParam String documento) {
        Usuario encontrado = cooperativaService.buscarCandidato(documento);

<<<<<<< HEAD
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
=======
        return ResponseEntity.ok(Map.of(
                "nome", encontrado.getNome() == null ? "" : encontrado.getNome(),
                "email", encontrado.getEmail() == null ? "" : encontrado.getEmail()));
    }

    // Passo 2: confirma e informa a placa do veículo, que é da cooperativa.
    @PostMapping("/cadastrar-coletor")
    public ResponseEntity<?> cadastrarColetor(@AuthenticationPrincipal UsuarioAutenticado eu,
                                              @Valid @RequestBody CadastrarColetorRequest dados) {
        Coletor salvo = cooperativaService.promoverAColetor(
                eu.id(), dados.documento(), dados.placaVeiculo());

        return ResponseEntity.ok("Coletor " + salvo.getNome() + " cadastrado com sucesso!");
    }

    /* Tira o coletor da equipe. A conta da pessoa continua existindo, e o
       histórico de coletas dela também. */
    @DeleteMapping("/coletores/{coletorId}")
    public ResponseEntity<?> removerColetor(@AuthenticationPrincipal UsuarioAutenticado eu,
                                            @PathVariable Long coletorId) {
        cooperativaService.removerDaEquipe(eu.id(), coletorId);

        return ResponseEntity.ok("Coletor removido da equipe.");
    }

    // Aqui o Java busca no banco apenas quem trabalha para essa Cooperativa específica.
    // Devolve ColetorResponse: a entidade levava o endereço de casa de cada um.
    @GetMapping("/meus-coletores")
    public ResponseEntity<List<ColetorResponse>> listarMeusColetores(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return ResponseEntity.ok(cooperativaService.listarColetores(eu.id()).stream()
                .map(ColetorResponse::de)
                .toList());
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
    }
}