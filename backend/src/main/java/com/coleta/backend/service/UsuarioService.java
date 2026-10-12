package com.coleta.backend.service;

import com.coleta.backend.dto.CadastroRequest;
import com.coleta.backend.exception.InvalidCredentialsException;
import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

// Regras de cadastro e login. Nenhuma senha entra ou sai daqui em texto puro.
@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    // Quem transforma a senha em hash no cadastro e confere no login
    @Autowired
    private PasswordEncoder passwordEncoder;

    /* Monta a conta do zero, campo por campo, a partir do que a tela mandou.
     * O id nunca vem de fora: o objeto nasce sem ele, e o save() só pode criar
     * uma conta nova — nunca sobrescrever a de outra pessoa. */
    public Usuario cadastrar(CadastroRequest dados) {
        exigirSenha(dados.senha(), "Erro: a senha é obrigatória.");

        // O Java verifica a palavra exata que o React enviou
        if ("COOPERATIVA".equals(dados.tipoUsuario())) {
            Cooperativa coop = new Cooperativa();
            preencher(coop, dados, "COOPERATIVA");

            // Salva usando o CooperativaRepository, para cair na tabela cooperativa
            return cooperativaRepository.save(coop);
        }

        // Se não for cooperativa, força o tipo MORADOR e salva na tabela comum
        Usuario morador = new Usuario();
        preencher(morador, dados, "MORADOR");

        return usuarioRepository.save(morador);
    }

    public Usuario autenticar(String documento, String senha) {
        Usuario usuario = usuarioRepository.findByDocumento(documento)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado!"));

        // O matches refaz o hash do que a pessoa digitou e compara com o do banco.
        // Não dá para fazer o caminho contrário e descobrir a senha a partir do hash.
        if (!passwordEncoder.matches(senha, usuario.getSenha())) {
            throw new InvalidCredentialsException("Senha incorreta!");
        }

        return usuario;
    }

    /* Copia só os campos permitidos. O tipo vem decidido pelo Service, nunca
     * direto do JSON: senão qualquer um se cadastraria como COLETOR. */
    private void preencher(Usuario usuario, CadastroRequest dados, String tipo) {
        usuario.setNome(dados.nome());
        usuario.setEmail(dados.email());
        usuario.setDocumento(dados.documento());
        usuario.setTelefone(dados.telefone());
        usuario.setSenha(passwordEncoder.encode(dados.senha()));
        usuario.setTipoUsuario(tipo);

        // Dados de endereço
        usuario.setCep(dados.cep());
        usuario.setRua(dados.rua());
        usuario.setNumero(dados.numero());
        usuario.setBairro(dados.bairro());
        usuario.setCidade(dados.cidade());
        usuario.setEstado(dados.estado());
        usuario.setComplemento(dados.complemento());
        usuario.setEndereco(dados.endereco());
    }

    // Sem senha não há hash: recusa aqui, em vez de estourar dentro do encode
    private void exigirSenha(String senha, String mensagem) {
        if (senha == null || senha.isBlank()) {
            throw new BusinessRuleException(mensagem);
        }
    }
}
