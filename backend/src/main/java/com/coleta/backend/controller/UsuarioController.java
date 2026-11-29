package com.coleta.backend.controller;

import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @Autowired
    private UsuarioRepository repository;

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    private String formatarCpf(String digitos) {
        if (digitos == null || digitos.length() != 11) return digitos;
        return digitos.replaceFirst("(\\d{3})(\\d{3})(\\d{3})(\\d{2})", "$1.$2.$3-$4");
    }

    private String formatarCnpj(String digitos) {
        if (digitos == null || digitos.length() != 14) return digitos;
        return digitos.replaceFirst("(\\d{2})(\\d{3})(\\d{3})(\\d{4})(\\d{2})", "$1.$2.$3/$4-$5");
    }

    private boolean documentoJaExiste(String documento) {
        if (documento == null || documento.isBlank()) return false;
        if (repository.existsByDocumento(documento)) return true;

        String apenasDigitos = documento.replaceAll("\\D", "");
        if (!apenasDigitos.isEmpty() && repository.existsByDocumento(apenasDigitos)) return true;

        if (apenasDigitos.length() == 11) {
            return repository.existsByDocumento(formatarCpf(apenasDigitos));
        }
        if (apenasDigitos.length() == 14) {
            return repository.existsByDocumento(formatarCnpj(apenasDigitos));
        }
        return false;
    }

    private Optional<Usuario> buscarUsuarioPorDocumentoFlexivel(String documento) {
        if (documento == null || documento.isBlank()) return Optional.empty();

        Optional<Usuario> usuarioOpt = repository.findByDocumento(documento);
        if (usuarioOpt.isPresent()) return usuarioOpt;

        String apenasDigitos = documento.replaceAll("\\D", "");
        usuarioOpt = repository.findByDocumento(apenasDigitos);
        if (usuarioOpt.isPresent()) return usuarioOpt;

        if (apenasDigitos.length() == 11) {
            return repository.findByDocumento(formatarCpf(apenasDigitos));
        }
        if (apenasDigitos.length() == 14) {
            return repository.findByDocumento(formatarCnpj(apenasDigitos));
        }

        return Optional.empty();
    }

    // Rota 1: Cadastro Inteligente (Separa Morador e Cooperativa)
    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrar(@RequestBody Usuario dados) {

        if (documentoJaExiste(dados.getDocumento())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("CPF/CNPJ já cadastrado!");
        }

        if (dados.getEmail() != null && repository.existsByEmail(dados.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("E-mail já cadastrado!");
        }

        try {
            if ("COOPERATIVA".equals(dados.getTipoUsuario())) {
                Cooperativa coop = new Cooperativa();
                coop.setNome(dados.getNome());
                coop.setEmail(dados.getEmail());
                coop.setDocumento(dados.getDocumento());
                coop.setCnpjDaEmpresa(dados.getDocumento());
                coop.setSenha(dados.getSenha());
                coop.setTelefone(dados.getTelefone());
                coop.setTipoUsuario("COOPERATIVA");

                coop.setCep(dados.getCep());
                coop.setEndereco(dados.getEndereco());
                coop.setComplemento(dados.getComplemento());
                coop.setRua(dados.getRua());
                coop.setNumero(dados.getNumero());
                coop.setBairro(dados.getBairro());
                coop.setCidade(dados.getCidade());
                coop.setEstado(dados.getEstado());

                cooperativaRepository.save(coop);
                return ResponseEntity.status(HttpStatus.CREATED).body(coop);
            } else {
                dados.setTipoUsuario("MORADOR");
                repository.save(dados);
                return ResponseEntity.status(HttpStatus.CREATED).body(dados);
            }
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Já existe um usuário cadastrado com este CPF/CNPJ ou e-mail!");
        }
    }

    // Rota 2: Login (identifica se o CPF/CNPJ não existe ou se a senha está incorreta)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais) {
        String documento = credenciais.get("documento");
        String senha = credenciais.get("senha");

        String apenasDigitos = (documento == null) ? "" : documento.replaceAll("\\D", "");

        if (apenasDigitos.length() != 11 && apenasDigitos.length() != 14) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "codigo", "DOCUMENTO_INVALIDO",
                    "campo", "documento",
                    "mensagem", "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido."
            ));
        }

        String tipoDocumento = (apenasDigitos.length() == 11) ? "CPF" : "CNPJ";
        Optional<Usuario> usuarioOpt = buscarUsuarioPorDocumentoFlexivel(documento);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                    "codigo", "DOCUMENTO_NAO_CADASTRADO",
                    "campo", "documento",
                    "mensagem", "Este " + tipoDocumento + " não está cadastrado no sistema."
            ));
        }

        Usuario usuario = usuarioOpt.get();

        if (usuario.getSenha() == null || !usuario.getSenha().equals(senha)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "codigo", "SENHA_INCORRETA",
                    "campo", "senha",
                    "mensagem", "Senha incorreta! Verifique e tente novamente."
            ));
        }

        return ResponseEntity.ok(usuario);
    }

    // Rota 3: Login do Coletor (apenas CPF, aceita com ou sem pontuação)
    @PostMapping("/login-coletor")
    public ResponseEntity<?> loginColetor(@RequestBody Map<String, String> credenciais) {
        String documento = credenciais.get("documento");
        String apenasDigitos = (documento == null) ? "" : documento.replaceAll("\\D", "");

        if (apenasDigitos.length() != 11) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "codigo", "DOCUMENTO_INVALIDO",
                    "campo", "documento",
                    "mensagem", "Informe um CPF válido com 11 dígitos."
            ));
        }

        Optional<Coletor> coletorOpt = coletorRepository.findByDocumento(documento);
        if (coletorOpt.isEmpty()) {
            coletorOpt = coletorRepository.findByDocumento(apenasDigitos);
        }
        if (coletorOpt.isEmpty()) {
            coletorOpt = coletorRepository.findByDocumento(formatarCpf(apenasDigitos));
        }

        if (coletorOpt.isPresent()) {
            return ResponseEntity.ok(coletorOpt.get());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                    "codigo", "DOCUMENTO_NAO_CADASTRADO",
                    "campo", "documento",
                    "mensagem", "Este CPF não está cadastrado como coletor."
            ));
        }
    }

    // Rota 4: Redefinição de senha (usada pela tela /forgot)
    @PostMapping("/redefinir-senha")
    public ResponseEntity<?> redefinirSenha(@RequestBody Map<String, String> dados) {
        String documento = dados.get("documento");
        String email = dados.get("email");
        String novaSenha = dados.get("novaSenha");

        if (documento == null || documento.isBlank() || email == null || email.isBlank() || novaSenha == null) {
            return ResponseEntity.badRequest().body("Preencha todos os campos obrigatórios.");
        }

        if (novaSenha.length() < 6) {
            return ResponseEntity.badRequest().body("A nova senha deve ter pelo menos 6 caracteres.");
        }

        Optional<Usuario> usuarioOpt = buscarUsuarioPorDocumentoFlexivel(documento);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Nenhuma conta encontrada com este CPF/CNPJ.");
        }

        Usuario usuario = usuarioOpt.get();
        if (usuario.getEmail() == null || !usuario.getEmail().equalsIgnoreCase(email.trim())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("O e-mail informado não confere com o cadastro.");
        }

        usuario.setSenha(novaSenha);
        repository.save(usuario);

        return ResponseEntity.ok("Senha redefinida com sucesso!");
    }

    // Rota 5: Rota administrativa (Cooperativa cadastra Coletor)
    @PostMapping("/cooperativa/{idCoo}/cadastrar-coletor")
    public ResponseEntity<?> cadastrarFuncionario(@PathVariable Long idCoo, @RequestBody Coletor novoColetor) {

        Optional<Cooperativa> coopOpt = cooperativaRepository.findById(idCoo);

        if (coopOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Erro: Cooperativa não encontrada!");
        }

        if (documentoJaExiste(novoColetor.getDocumento())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("CPF já cadastrado!");
        }

        if (novoColetor.getEmail() != null && repository.existsByEmail(novoColetor.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("E-mail já cadastrado!");
        }

        try {
            Cooperativa cooperativa = coopOpt.get();
            novoColetor.setCooperativa(cooperativa);
            novoColetor.setTipoUsuario("COLETOR");

            coletorRepository.save(novoColetor);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Coletor cadastrado com sucesso pela empresa " + cooperativa.getNome());
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Já existe um usuário cadastrado com este CPF ou e-mail!");
        }
    }
}