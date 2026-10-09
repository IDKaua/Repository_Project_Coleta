package com.coleta.backend.service;

import com.coleta.backend.exception.RecursoNaoEncontradoException;
import com.coleta.backend.exception.RegraDeNegocioException;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

// Regras da cooperativa. O @Transactional fica aqui, e não no Controller:
// a transação tem que cobrir a regra inteira, não só a chamada HTTP.
@Service
public class CooperativaService {

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Coletor cadastrarColetor(Long idCoop, Coletor novoColetor) {
        if (novoColetor.getSenha() == null || novoColetor.getSenha().isBlank()) {
            throw new RegraDeNegocioException("Erro: a senha do coletor é obrigatória.");
        }

        Cooperativa cooperativa = buscarOuCriarEntradaDeCooperativa(idCoop);

        novoColetor.setCooperativa(cooperativa);
        novoColetor.setTipoUsuario("COLETOR");
        novoColetor.setSenha(passwordEncoder.encode(novoColetor.getSenha()));

        try {
            return coletorRepository.save(novoColetor);
        } catch (Exception e) {
            // O CPF é único no banco, então cadastrar um repetido cai aqui
            throw new RegraDeNegocioException("Erro ao salvar coletor: " + e.getMessage());
        }
    }

    // Aqui o Java busca no banco apenas quem trabalha para essa Cooperativa específica
    public List<Coletor> listarColetores(Long idCoop) {
        return coletorRepository.findByCooperativaId(idCoop);
    }

    private Cooperativa buscarOuCriarEntradaDeCooperativa(Long idCoop) {
        // 1. Tenta buscar a cooperativa normalmente (tabela JOINED)
        Optional<Cooperativa> coopOpt = cooperativaRepository.findById(idCoop);

        if (coopOpt.isEmpty()) {
            // 2. Fallback: verifica se existe como Usuario com tipo COOPERATIVA
            Optional<Usuario> userOpt = usuarioRepository.findById(idCoop);

            if (userOpt.isPresent() && "COOPERATIVA".equals(userOpt.get().getTipoUsuario())) {
                // Insere diretamente na tabela cooperativa via SQL nativo
                // (o JPA JOINED inheritance impede fazer isso via save() normal)
                entityManager.createNativeQuery("INSERT INTO cooperativa (id) VALUES (:id)")
                        .setParameter("id", idCoop)
                        .executeUpdate();
                entityManager.flush();
                entityManager.clear();

                // Agora busca normalmente — a entrada JOINED foi criada
                coopOpt = cooperativaRepository.findById(idCoop);
            }
        }

        return coopOpt.orElseThrow(() -> new RecursoNaoEncontradoException(
                "Erro: Cooperativa com ID " + idCoop + " não encontrada no sistema."));
    }
}
