package com.coleta.backend.controller;

import com.coleta.backend.dto.ColetaResponse;
import com.coleta.backend.dto.SolicitarColetaRequest;
import com.coleta.backend.model.Coleta;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.ColetaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/* Nenhuma rota aqui recebe o id de quem está agindo: ele vem do token, pelo
 * @AuthenticationPrincipal. Antes vinha na URL, e bastava trocar o número para
 * agir em nome de outra cooperativa. O token é assinado pelo servidor, então o
 * navegador não consegue forjar. */
@RestController
@RequestMapping("/api/coletas")
public class ColetaController {

    @Autowired
    private ColetaService coletaService;

    /* As coletas que dizem respeito a quem está pedindo. Substituiu a antiga
     * /all, que entregava as coletas de TODO MUNDO — com endereço e telefone —
     * para qualquer pessoa logada.
     *
     * Toda rota daqui devolve ColetaResponse, nunca a entidade: ela levava o
     * morador, o coletor e a cooperativa inteiros, com CPF e e-mail. */
    @GetMapping("/minhas")
    public List<ColetaResponse> minhasColetas(@AuthenticationPrincipal UsuarioAutenticado eu) {
        if (eu.ehCooperativa()) {
            return resumir(coletaService.listarDaCooperativa(eu.id()));
        }

        if (eu.ehColetor()) {
            return resumir(coletaService.listarDoColetor(eu.id()));
        }

        return resumir(coletaService.listarDoMorador(eu.id()));
    }

    // Recebe o SolicitarColetaRequest, e não a entidade: id, cooperativa,
    // coletor e status no JSON não têm onde cair
    @PostMapping("/solicitar")
    public ResponseEntity<?> solicitarColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                             @Valid @RequestBody SolicitarColetaRequest dados) {
        return ResponseEntity.ok(ColetaResponse.de(coletaService.solicitar(eu.id(), dados)));
    }

    /* A última posição conhecida do caminhão.
     *
     * A tela de rastreio chama ao abrir, para o caminhão já aparecer no lugar
     * certo em vez de o mapa ficar vazio até a próxima mensagem do GPS. */
    @GetMapping("/{coletaId}/posicao")
    public ResponseEntity<?> posicaoAtual(@AuthenticationPrincipal UsuarioAutenticado eu,
                                          @PathVariable Long coletaId) {

        if (!coletaService.podeAcompanhar(coletaId, eu.id())) {
            return ResponseEntity.status(403).body("Esta coleta não é sua.");
        }

        Coleta coleta = coletaService.buscarParaAcompanhar(coletaId);

        // Ainda não saiu: a tela entende o 204 como "sem posição por enquanto"
        if (coleta.getRastreioLatitude() == null) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(Map.of(
                "lat", coleta.getRastreioLatitude(),
                "lng", coleta.getRastreioLongitude(),
                "atualizadoEm", String.valueOf(coleta.getRastreioAtualizadoEm())));
    }

    // ----- Mural: só cooperativa chega aqui, pelo SecurityConfig -----

    @GetMapping("/disponiveis")
    public List<ColetaResponse> disponiveis(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return resumir(coletaService.listarDisponiveisPara(eu.id()));
    }

    @GetMapping("/recusadas")
    public List<ColetaResponse> recusadas(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return resumir(coletaService.listarRecusadasPor(eu.id()));
    }

    // Quem chamar primeiro leva. Quem chegar depois recebe 400 com o motivo.
    @PutMapping("/aceitar/{coletaId}")
    public ResponseEntity<?> aceitarColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                           @PathVariable Long coletaId) {
        return ResponseEntity.ok(ColetaResponse.de(coletaService.aceitar(coletaId, eu.id())));
    }

    @PutMapping("/recusar/{coletaId}")
    public ResponseEntity<?> recusarColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                           @PathVariable Long coletaId) {
        coletaService.recusar(coletaId, eu.id());
        return ResponseEntity.ok("Coleta recusada.");
    }

    @DeleteMapping("/recusar/{coletaId}")
    public ResponseEntity<?> desfazerRecusa(@AuthenticationPrincipal UsuarioAutenticado eu,
                                            @PathVariable Long coletaId) {
        coletaService.desfazerRecusa(coletaId, eu.id());
        return ResponseEntity.ok("Coleta devolvida ao mural.");
    }

    // ----- Operação da coleta -----

    @PutMapping("/atribuir/{coletaId}/{coletorId}")
    public ResponseEntity<?> atribuirColetor(@AuthenticationPrincipal UsuarioAutenticado eu,
                                             @PathVariable Long coletaId,
                                             @PathVariable Long coletorId) {
        return ResponseEntity.ok(ColetaResponse.de(coletaService.atribuirColetor(coletaId, coletorId, eu.id())));
    }

    // Cooperativa dona, coletor designado e morador podem finalizar. Quem
    // confere qual dos três é quem está pedindo é o ColetaService.
    @PutMapping("/finalizar/{coletaId}")
    public ResponseEntity<?> finalizarColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                             @PathVariable Long coletaId) {
        coletaService.finalizar(coletaId, eu.id());
        return ResponseEntity.ok("Sucesso! Coleta finalizada. O morador foi destravado!");
    }

    @DeleteMapping("/excluir/{coletaId}")
    public ResponseEntity<?> excluirColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                           @PathVariable Long coletaId) {
        coletaService.excluir(coletaId, eu.id());
        return ResponseEntity.ok("Coleta excluída com sucesso!");
    }

    private static List<ColetaResponse> resumir(List<Coleta> coletas) {
        return coletas.stream().map(ColetaResponse::de).toList();
    }
}
