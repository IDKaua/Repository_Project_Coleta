package com.coleta.backend.controller;

import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    // Trouxe todos os Repositories para o topo por organização
    @Autowired
    private UsuarioRepository repository;

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    // Quem transforma a senha em hash no cadastro e confere no login
    @Autowired
    private PasswordEncoder passwordEncoder;

    // Rota 1: O Cadastro Inteligente (Separa Morador e Cooperativa)
    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrar(@RequestBody Usuario dados) {
        if (dados.getSenha() == null || dados.getSenha().isBlank()) {
            return ResponseEntity.badRequest().body("Erro: a senha é obrigatória.");
        }

        // O Java verifica a palavra exata que o React enviou
        if ("COOPERATIVA".equals(dados.getTipoUsuario())) {

            // Instancia a classe filha para forçar a criação na tabela cooperativa
            Cooperativa coop = new Cooperativa();
            coop.setNome(dados.getNome());
            coop.setEmail(dados.getEmail());
            coop.setDocumento(dados.getDocumento());
            coop.setSenha(passwordEncoder.encode(dados.getSenha()));
            coop.setTelefone(dados.getTelefone());
            coop.setTipoUsuario("COOPERATIVA");
            
            // Copia os dados de endereço
            coop.setCep(dados.getCep());
            coop.setRua(dados.getRua());
            coop.setNumero(dados.getNumero());
            coop.setBairro(dados.getBairro());
            coop.setCidade(dados.getCidade());
            coop.setEstado(dados.getEstado());
            
            // AQUI ESTÁ A MÁGICA: Salva usando o CooperativaRepository!
            cooperativaRepository.save(coop); 
            return ResponseEntity.ok(coop);
            
        } else {
            // Se não for cooperativa, força o tipo MORADOR e salva na tabela comum
            dados.setTipoUsuario("MORADOR");
            dados.setSenha(passwordEncoder.encode(dados.getSenha()));
            repository.save(dados);
            return ResponseEntity.ok(dados);
        }
    }

    // Rota 2: A Mágica do Login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais) {
        String documento = credenciais.get("documento");
        String senha = credenciais.get("senha");

        Optional<Usuario> usuarioOpt = repository.findByDocumento(documento);

        if (usuarioOpt.isPresent()) {
            Usuario usuario = usuarioOpt.get();

            // O matches refaz o hash do que a pessoa digitou e compara com o do banco.
            // Não dá para fazer o caminho contrário e descobrir a senha a partir do hash.
            if (passwordEncoder.matches(senha, usuario.getSenha())) {
                return ResponseEntity.ok(usuario);
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Senha incorreta!");
            }
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado!"); 
        }
    }

    // Rota 3: Login do Coletor (apenas CPF, sem senha)
    @PostMapping("/login-coletor")
    public ResponseEntity<?> loginColetor(@RequestBody Map<String, String> credenciais) {
        String documento = credenciais.get("documento");

        Optional<Coletor> coletorOpt = coletorRepository.findByDocumento(documento);

        if (coletorOpt.isPresent()) {
            Coletor coletor = coletorOpt.get();
            return ResponseEntity.ok(coletor);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Coletor não encontrado com este CPF!");
        }
    }

    // Rota 4: A rota administrativa (Cooperativa cadastra Coletor)
    @PostMapping("/cooperativa/{idCoo}/cadastrar-coletor")
    public ResponseEntity<?> cadastrarFuncionario(@PathVariable Long idCoo, @RequestBody Coletor novoColetor) {

        if (novoColetor.getSenha() == null || novoColetor.getSenha().isBlank()) {
            return ResponseEntity.badRequest().body("Erro: a senha do coletor é obrigatória.");
        }
        
        Optional<Cooperativa> coopOpt = cooperativaRepository.findById(idCoo);
        
        if (coopOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Erro: Cooperativa não encontrada!");
        }

        Cooperativa cooperativa = coopOpt.get();
        
        novoColetor.setCooperativa(cooperativa); 
        novoColetor.setTipoUsuario("COLETOR");
        novoColetor.setSenha(passwordEncoder.encode(novoColetor.getSenha()));

        coletorRepository.save(novoColetor);
        
        return ResponseEntity.ok("Coletor cadastrado com sucesso pela empresa " + cooperativa.getNome());
    }
}