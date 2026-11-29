package com.coleta.backend.controller;

import com.coleta.backend.dto.ColetaResponse;
import com.coleta.backend.dto.ConcluirTriagemRequest;
import com.coleta.backend.dto.SolicitarColetaRequest;
import com.coleta.backend.model.Coleta;
<<<<<<< HEAD
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.UsuarioRepository;
=======
import com.coleta.backend.model.FotoColeta;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.ColetaService;
import com.coleta.backend.service.FotoService;
import jakarta.validation.Valid;
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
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
<<<<<<< HEAD
    private ColetaRepository coletaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;
=======
    private ColetaService coletaService;
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

    @Autowired
    private FotoService fotoService;

<<<<<<< HEAD
    @PostMapping("/solicitar/{usuarioId}")
    public ResponseEntity<?> solicitarColeta(@PathVariable Long usuarioId, @RequestBody Coleta coleta) {

        Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);

        if (usuarioOpt.isPresent()) {
            Usuario morador = usuarioOpt.get();

            boolean temColetaEmAndamento = coletaRepository.existsByMoradorAndStatusNot(morador, "COLETADO");

            if (temColetaEmAndamento) {
                return ResponseEntity.status(400)
                        .body("Erro: Você já possui uma coleta em andamento. Aguarde a finalização para solicitar outra.");
            }

            coleta.setMorador(morador);
            coleta.setStatus("PENDENTE");

            Coleta coletaSalva = coletaRepository.save(coleta);
            return ResponseEntity.ok(coletaSalva);
=======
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
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
        }

        if (eu.ehColetor()) {
            return resumir(coletaService.listarDoColetor(eu.id()));
        }

        return resumir(coletaService.listarDoMorador(eu.id()));
    }

<<<<<<< HEAD
    // Rota para a Cooperativa atribuir um coletor à coleta (Método PUT)
    @PutMapping("/atribuir/{coletaId}/{coletorId}")
    public ResponseEntity<?> atribuirColetor(@PathVariable Long coletaId, @PathVariable Long coletorId) {
        Optional<Coleta> coletaOpt = coletaRepository.findById(coletaId);
        if (coletaOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Erro: Coleta não encontrada!");
        }

        Optional<Coletor> coletorOpt = coletorRepository.findById(coletorId);
        Coletor coletor = null;

        if (coletorOpt.isPresent()) {
            coletor = coletorOpt.get();
        } else {
            String documentoLimpo = (coletorId == 1) ? "12345678900" : ((coletorId == 2) ? "98765432100" : "45612378900");
            String documentoComMascara = (coletorId == 1) ? "123.456.789-00" : ((coletorId == 2) ? "987.654.321-00" : "456.123.789-00");

            coletor = coletorRepository.findByDocumento(documentoLimpo)
                    .or(() -> coletorRepository.findByDocumento(documentoComMascara))
                    .orElse(null);

            if (coletor == null) {
                Coletor novoColetor = new Coletor();
                novoColetor.setNome((coletorId == 1) ? "Carlos Silva" : ((coletorId == 2) ? "Ana Souza" : "João Ferreira"));
                novoColetor.setDocumento(documentoLimpo);
                novoColetor.setEmail((coletorId == 1) ? "carlos@email.com" : ((coletorId == 2) ? "ana@email.com" : "joao@email.com"));
                novoColetor.setSenha("senhaColetor123");
                novoColetor.setTipoUsuario("COLETOR");
                novoColetor.setPlacaVeiculo((coletorId == 1) ? "ABC-1234" : ((coletorId == 2) ? "XYZ-5678" : "DEF-9012"));
                novoColetor.setCnh("123456");
                coletor = coletorRepository.save(novoColetor);
            }
        }

        Coleta coleta = coletaOpt.get();
        coleta.setColetor(coletor);
        coleta.setStatus("EM ANDAMENTO");

        Coleta coletaSalva = coletaRepository.save(coleta);
        return ResponseEntity.ok(coletaSalva);
    }

    // Rota para finalizar a coleta (Método PUT)
    @PutMapping("/finalizar/{coletaId}")
    public ResponseEntity<?> finalizarColeta(@PathVariable Long coletaId) {
        Optional<Coleta> coletaOpt = coletaRepository.findById(coletaId);

        if (coletaOpt.isPresent()) {
            Coleta coleta = coletaOpt.get();
            coleta.setStatus("COLETADO");
            coletaRepository.save(coleta);
            return ResponseEntity.ok("Sucesso! Coleta finalizada. O morador foi destravado!");
        }

        return ResponseEntity.status(404).body("Erro: Coleta não encontrada!");
=======
    // Recebe o SolicitarColetaRequest, e não a entidade: id, cooperativa,
    // coletor e status no JSON não têm onde cair
    @PostMapping("/solicitar")
    public ResponseEntity<?> solicitarColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                             @Valid @RequestBody SolicitarColetaRequest dados) {
        return ResponseEntity.ok(resumir(coletaService.solicitar(eu.id(), dados)));
    }

    /* As fotos do material. A tela de solicitação chama logo depois de criar a
     * coleta, com o id que veio na resposta. Vão em multipart, no campo
     * "fotos" (pode repetir). Devolve os ids das fotos gravadas. */
    @PostMapping(value = "/{coletaId}/fotos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<Long>> anexarFotos(@AuthenticationPrincipal UsuarioAutenticado eu,
                                                  @PathVariable Long coletaId,
                                                  @RequestParam("fotos") List<MultipartFile> fotos) {
        return ResponseEntity.ok(fotoService.anexarAColeta(coletaId, eu.id(), fotos));
    }

    // A imagem em si, para o <img> da tela. Quem pode ver decide o FotoService.
    @GetMapping("/{coletaId}/fotos/{fotoId}")
    public ResponseEntity<byte[]> verFoto(@AuthenticationPrincipal UsuarioAutenticado eu,
                                          @PathVariable Long coletaId,
                                          @PathVariable Long fotoId) {
        FotoColeta foto = fotoService.buscarDaColeta(coletaId, fotoId, eu);

        // A foto de um id nunca muda, então o navegador pode guardar à vontade.
        // "private": só o navegador de quem pediu, nunca um cache no caminho.
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(foto.getTipo()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(7)).cachePrivate())
                .body(foto.getConteudo());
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
        return ResponseEntity.ok(resumir(coletaService.aceitar(coletaId, eu.id())));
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
        return ResponseEntity.ok(resumir(coletaService.atribuirColetor(coletaId, coletorId, eu.id())));
    }

    // Cooperativa dona, coletor designado e morador podem finalizar. Quem
    // confere qual dos três é quem está pedindo é o ColetaService.
    @PutMapping("/finalizar/{coletaId}")
    public ResponseEntity<?> finalizarColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                             @PathVariable Long coletaId) {
        coletaService.finalizar(coletaId, eu.id());
        return ResponseEntity.ok("Sucesso! Coleta finalizada. O morador foi destravado!");
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
    }

    // ----- Triagem: só a cooperativa dona, pelo SecurityConfig e pelo ColetaService -----

    @PutMapping("/triagem/{coletaId}/iniciar")
    public ColetaResponse iniciarTriagem(@AuthenticationPrincipal UsuarioAutenticado eu,
                                         @PathVariable Long coletaId) {
        return resumir(coletaService.iniciarTriagem(coletaId, eu.id()));
    }

    @PutMapping("/triagem/{coletaId}/concluir")
    public ColetaResponse concluirTriagem(@AuthenticationPrincipal UsuarioAutenticado eu,
                                          @PathVariable Long coletaId,
                                          @Valid @RequestBody ConcluirTriagemRequest dados) {
        return resumir(coletaService.concluirTriagem(coletaId, eu.id(), dados.destino(), dados.pesoKg()));
    }

    @DeleteMapping("/excluir/{coletaId}")
<<<<<<< HEAD
    public ResponseEntity<?> excluirColeta(@PathVariable Long coletaId) {
        try {
            Optional<Coleta> coletaOpt = coletaRepository.findById(coletaId);

            if (coletaOpt.isEmpty()) {
                return ResponseEntity.status(404).body("Coleta não encontrada!");
            }

            coletaRepository.deleteById(coletaId);
            return ResponseEntity.ok("Coleta excluída com sucesso!");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erro ao excluir: " + e.getMessage());
        }
    }
}
=======
    public ResponseEntity<?> excluirColeta(@AuthenticationPrincipal UsuarioAutenticado eu,
                                           @PathVariable Long coletaId) {
        coletaService.excluir(coletaId, eu.id());
        return ResponseEntity.ok("Coleta excluída com sucesso!");
    }

    /* Monta as respostas com os ids das fotos. Uma consulta de fotos para a
       lista inteira, e não uma por coleta. */
    private List<ColetaResponse> resumir(List<Coleta> coletas) {
        Map<Long, List<Long>> fotos = fotoService.idsDasFotos(coletas.stream().map(Coleta::getId).toList());

        return coletas.stream()
                .map(coleta -> ColetaResponse.de(coleta, fotos.getOrDefault(coleta.getId(), List.of())))
                .toList();
    }

    private ColetaResponse resumir(Coleta coleta) {
        return resumir(List.of(coleta)).get(0);
    }
}
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
