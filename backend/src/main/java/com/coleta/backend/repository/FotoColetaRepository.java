package com.coleta.backend.repository;

import com.coleta.backend.model.FotoColeta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

// As consultas de listagem devolvem só ids, nunca a entidade: cada FotoColeta
// carrega a imagem inteira, e o mural não precisa de megabytes para saber
// que uma coleta tem duas fotos.
public interface FotoColetaRepository extends JpaRepository<FotoColeta, Long> {

    long countByColetaId(Long coletaId);

    // Busca pelo id E pela coleta: a foto de outra coleta não é achada
    Optional<FotoColeta> findByIdAndColetaId(Long id, Long coletaId);

    // Pares [coletaId, fotoId] de várias coletas de uma vez. Uma consulta só
    // para a lista inteira, em vez de uma por coleta.
    @Query("SELECT f.coleta.id, f.id FROM FotoColeta f WHERE f.coleta.id IN :coletaIds ORDER BY f.id")
    List<Object[]> idsDasFotos(@Param("coletaIds") Collection<Long> coletaIds);

    // DELETE direto no banco: o deleteBy derivado carregaria cada imagem antes de apagar
    @Modifying
    @Query("DELETE FROM FotoColeta f WHERE f.coleta.id = :coletaId")
    void apagarDaColeta(@Param("coletaId") Long coletaId);
}
