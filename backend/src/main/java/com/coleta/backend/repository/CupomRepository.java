package com.coleta.backend.repository;

import com.coleta.backend.model.Cupom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CupomRepository extends JpaRepository<Cupom, Long> {

    boolean existsByChave(String chave);

    // A vitrine, do mais barato para o mais caro
    List<Cupom> findAllByOrderByCustoAscIdAsc();

    /* Tira uma unidade do estoque, se ainda houver. Mesmo raciocínio do
     * "aceitar" das coletas: checar e gravar num UPDATE só, para duas trocas
     * simultâneas não levarem a última unidade juntas. Devolve 1 se conseguiu
     * e 0 se esgotou. */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE Cupom c SET c.estoque = c.estoque - 1 WHERE c.id = :cupomId AND c.estoque > 0")
    int baixarEstoque(@Param("cupomId") Long cupomId);
}
