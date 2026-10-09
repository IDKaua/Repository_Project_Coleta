package com.coleta.backend.service;

import com.coleta.backend.exception.CredenciaisInvalidasException;
import com.coleta.backend.exception.RecursoNaoEncontradoException;
import com.coleta.backend.exception.RegraDeNegocioException;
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

    public Usuario cadastrar(Usuario dados) {
        exigirSenha(dados.getSenha(), "Erro: a senha é obrigatória.");

        // O Java verifica a palavra exata que o React enviou
        if ("COOPERATIVA".equals(dados.getTipoUsuario())) {
            return cadastrarCooperativa(dados);
        }

        // Se não for cooperativa, força o tipo MORADOR e salva na tabela comum
        dados.setTipoUsuario("MORADOR");
        dados.setSenha(passwordEncoder.encode(dados.getSenha()));

        return usuarioRepository.save(dados);
    }

    public Usuario autenticar(String documento, String senha) {
        Usuario usuario = usuarioRepository.findByDocumento(documento)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado!"));

        // O matches refaz o hash do que a pessoa digitou e compara com o do banco.
        // Não dá para fazer o caminho contrário e descobrir a senha a partir do hash.
        if (!passwordEncoder.matches(senha, usuario.getSenha())) {
            throw new CredenciaisInvalidasException("Senha incorreta!");
        }

        return usuario;
    }

    // O login do coletor pede só o CPF. Isso é um buraco conhecido, que entra
    // junto com a autenticação de verdade das rotas.
    public Coletor autenticarColetor(String documento) {
        return coletorRepository.findByDocumento(documento)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Coletor não encontrado com este CPF!"));
    }

    public Coletor cadastrarFuncionario(Long idCoo, Coletor novoColetor) {
        exigirSenha(novoColetor.getSenha(), "Erro: a senha do coletor é obrigatória.");

        // Esta rota responde 400 quando a cooperativa não existe, enquanto a
        // /api/cooperativas responde 404 no mesmo caso. Mantive como estava.
        Cooperativa cooperativa = cooperativaRepository.findById(idCoo)
                .orElseThrow(() -> new RegraDeNegocioException("Erro: Cooperativa não encontrada!"));

        novoColetor.setCooperativa(cooperativa);
        novoColetor.setTipoUsuario("COLETOR");
        novoColetor.setSenha(passwordEncoder.encode(novoColetor.getSenha()));

        return coletorRepository.save(novoColetor);
    }

    // Instancia a classe filha para forçar a criação na tabela cooperativa
    private Usuario cadastrarCooperativa(Usuario dados) {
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
        return cooperativaRepository.save(coop);
    }

    // Sem senha não há hash: recusa aqui, em vez de estourar dentro do encode
    private void exigirSenha(String senha, String mensagem) {
        if (senha == null || senha.isBlank()) {
            throw new RegraDeNegocioException(mensagem);
        }
    }
}
