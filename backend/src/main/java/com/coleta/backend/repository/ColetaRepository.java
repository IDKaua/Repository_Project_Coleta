package com.coleta.backend.repository;

import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ColetaRepository extends JpaRepository<Coleta, Long> {

    // Método para verificar se existe uma coleta ativa para um morador específico
    boolean existsByMoradorAndStatusNot(Usuario morador, String status);

    // Busca coletas atribuídas a um coletor que ainda não foram finalizadas
    List<Coleta> findByColetorIdAndStatusNot(Long coletorId, String status);

    // Busca todas as coletas de um coletor
    List<Coleta> findByColetorId(Long coletorId);

    // Tudo que este morador já pediu, para o histórico dele
    List<Coleta> findByMoradorId(Long moradorId);

    // As coletas que já são desta cooperativa
    List<Coleta> findByCooperativaId(Long cooperativaId);

    // O mural: coletas que ninguém aceitou ainda e que ESTA cooperativa não recusou
    @Query("""
            SELECT c FROM Coleta c
            WHERE c.cooperativa IS NULL
              AND c.id NOT IN (
                  SELECT r.coleta.id FROM ColetaRecusada r WHERE r.cooperativa.id = :cooperativaId
              )
            """)
    List<Coleta> buscarDisponiveisPara(@Param("cooperativaId") Long cooperativaId);

    // As que esta cooperativa recusou e continuam sem dono, para poder voltar atrás
    @Query("""
            SELECT c FROM Coleta c
            WHERE c.cooperativa IS NULL
              AND c.id IN (
                  SELECT r.coleta.id FROM ColetaRecusada r WHERE r.cooperativa.id = :cooperativaId
              )
            """)
    List<Coleta> buscarRecusadasPor(@Param("cooperativaId") Long cooperativaId);

    // Concluídas, aceitas por uma cooperativa e que ainda não renderam pontos.
    // Usada uma vez ao subir, para creditar as coletas de antes dos pontos no servidor.
    @Query("""
            SELECT c FROM Coleta c
            WHERE c.status = 'COLETADO'
              AND c.cooperativa IS NOT NULL
              AND c.morador IS NOT NULL
              AND c.id NOT IN (SELECT l.coletaId FROM LancamentoPontos l)
            ORDER BY c.id
            """)
    List<Coleta> buscarConcluidasSemPontos();

    /* Grava a última posição do caminhão.
     *
     * UPDATE direto em vez de carregar a coleta, mexer e salvar: isto roda a
     * cada atualização do GPS, então vale ser uma viagem só ao banco.
     *
     * clearAutomatically é obrigatório: o UPDATE passa por fora do JPA, que
     * continuaria devolvendo a coleta com a posição ANTIGA guardada em memória.
     * flushAutomatically garante que nada pendente se perca na frente dele. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Coleta c SET c.rastreioLatitude = :lat, c.rastreioLongitude = :lng, " +
           "c.rastreioAtualizadoEm = :quando WHERE c.id = :coletaId")
    void gravarPosicao(@Param("coletaId") Long coletaId,
                       @Param("lat") Double latitude,
                       @Param("lng") Double longitude,
                       @Param("quando") java.time.Instant quando);

    /* O coração do "quem aceitar primeiro leva".
     *
     * Duas cooperativas podem clicar em Aceitar no mesmo instante. Se a gente
     * lesse a coleta, checasse se está livre e depois gravasse, as duas
     * passariam na checagem e a última gravação venceria em silêncio — duas
     * cooperativas mandando coletor para o mesmo endereço.
     *
     * Aqui a checagem e a gravação são um único UPDATE: o "AND c.cooperativa IS
     * NULL" é avaliado pelo banco na hora de gravar. Exatamente uma consegue, e
     * o retorno diz quem foi: 1 para quem ganhou, 0 para quem chegou atrasada.
     */
    /* clearAutomatically: sem ele o aceitar() devolvia a coleta ainda SEM
       cooperativa, porque o JPA respondia com a cópia em memória de antes do
       UPDATE. Mesmo motivo do gravarPosicao acima. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Coleta c SET c.cooperativa = :cooperativa WHERE c.id = :coletaId AND c.cooperativa IS NULL")
    int aceitarSeAindaEstiverLivre(@Param("coletaId") Long coletaId, @Param("cooperativa") Cooperativa cooperativa);
}
