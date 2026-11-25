package com.coleta.backend.service;

import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.StatusColeta;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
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
    private ColetaRepository coletaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @PersistenceContext
    private EntityManager entityManager;

    /* Procura a pessoa pelo CPF para a cooperativa confirmar antes de promover.
     * Devolve só nome e e-mail: a cooperativa não precisa de mais nada para
     * saber se achou a pessoa certa. */
    public Usuario buscarCandidato(String documento) {
        Usuario usuario = usuarioRepository.findByDocumento(documento)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Esse CPF não tem cadastro no sistema. Peça para a pessoa se cadastrar primeiro."));

        recusarSeNaoPuderVirarColetor(usuario);

        return usuario;
    }

    /* Promove alguém que JÁ se cadastrou no sistema a coletor desta cooperativa.
     *
     * Antes esta rota criava uma pessoa do zero, com uma senha igual para todos
     * escrita no código. Agora a pessoa se cadastra sozinha, escolhe a própria
     * senha, e a cooperativa só a vincula à equipe. A cooperativa nunca vê nem
     * define senha de ninguém. */
    @Transactional
    public Coletor promoverAColetor(Long idCoop, String documento, String placaVeiculo) {
        Usuario usuario = buscarCandidato(documento);
        Cooperativa cooperativa = buscarOuCriarEntradaDeCooperativa(idCoop);

        /* O usuário já existe na tabela usuario. Virar coletor é ganhar a linha
         * correspondente na tabela coletor — e isso o save() do JPA não faz,
         * porque para ele trocar de tipo significa criar outra pessoa. */
        /* Se a pessoa já foi coletora antes e saiu de uma equipe, a linha dela
           na tabela coletor continua existindo — ela guarda o histórico. Nesse
           caso é UPDATE; um INSERT bateria na chave primária. */
        int atualizadas = entityManager.createNativeQuery(
                        "UPDATE coletor SET placa_veiculo = :placa, cooperativa_id = :coop WHERE id = :id")
                .setParameter("placa", placaVeiculo)
                .setParameter("coop", cooperativa.getId())
                .setParameter("id", usuario.getId())
                .executeUpdate();

        if (atualizadas == 0) {
            entityManager.createNativeQuery(
                            "INSERT INTO coletor (id, placa_veiculo, cooperativa_id) VALUES (:id, :placa, :coop)")
                    .setParameter("id", usuario.getId())
                    .setParameter("placa", placaVeiculo)
                    .setParameter("coop", cooperativa.getId())
                    .executeUpdate();
        }

        // Deixa de ser morador: o SecurityConfig passa a barrar o pedido de coleta
        entityManager.createNativeQuery("UPDATE usuario SET tipo_usuario = 'COLETOR' WHERE id = :id")
                .setParameter("id", usuario.getId())
                .executeUpdate();

        entityManager.flush();
        entityManager.clear();

        return coletorRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessRuleException("Não foi possível concluir o cadastro do coletor."));
    }

    private void recusarSeNaoPuderVirarColetor(Usuario usuario) {
        /* Quem já foi coletor e saiu de uma equipe pode ser contratado de novo.
           Só barra quem está trabalhando para alguém neste momento. */
        if (usuario instanceof Coletor coletor && coletor.getCooperativa() != null) {
            throw new BusinessRuleException("Essa pessoa já é coletora de outra cooperativa.");
        }

        if ("COOPERATIVA".equals(usuario.getTipoUsuario())) {
            throw new BusinessRuleException("Esse CPF é de uma cooperativa e não pode virar coletor.");
        }
    }
    /* Tira o coletor da equipe desta cooperativa.
     *
     * NÃO apaga a conta: ela é da pessoa, que se cadastrou sozinha e escolheu a
     * própria senha. E as coletas antigas apontam para este coletor — apagar
     * levaria o histórico junto. O vínculo com a cooperativa é que se desfaz.
     */
    @Transactional
    public void removerDaEquipe(Long idCoop, Long coletorId) {
        Coletor coletor = coletorRepository.findById(coletorId)
                .orElseThrow(() -> new ResourceNotFoundException("Coletor não encontrado."));

        if (coletor.getCooperativa() == null || !coletor.getCooperativa().getId().equals(idCoop)) {
            throw new BusinessRuleException("Esse coletor não é da sua cooperativa.");
        }

        /* Se ele está com coleta em andamento, o morador fica esperando alguém
           que saiu da equipe. Finalizar ou reatribuir vem antes. */
        if (!coletaRepository.findByColetorIdAndStatusIn(coletorId, StatusColeta.ATIVOS).isEmpty()) {
            throw new BusinessRuleException(
                    "Este coletor tem coleta em andamento. Finalize ou atribua a outro antes de removê-lo.");
        }

        entityManager.createNativeQuery("UPDATE coletor SET cooperativa_id = NULL WHERE id = :id")
                .setParameter("id", coletorId)
                .executeUpdate();

        // Volta a ser morador: recupera o perfil de usuário comum, podendo
        // solicitar coletas e acessar a loja normalmente.
        entityManager.createNativeQuery("UPDATE usuario SET tipo_usuario = 'MORADOR' WHERE id = :id")
                .setParameter("id", coletorId)
                .executeUpdate();

        entityManager.flush();
        entityManager.clear();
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

        return coopOpt.orElseThrow(() -> new ResourceNotFoundException(
                "Erro: Cooperativa com ID " + idCoop + " não encontrada no sistema."));
    }
}
