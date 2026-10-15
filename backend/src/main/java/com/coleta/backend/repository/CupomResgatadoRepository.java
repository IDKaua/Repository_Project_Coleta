package com.coleta.backend.repository;

import com.coleta.backend.model.CupomResgatado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface CupomResgatadoRepository extends JpaRepository<CupomResgatado, Long> {

    // "Meus Cupons", do mais recente para o mais antigo
    List<CupomResgatado> findByMoradorIdOrderByResgatadoEmDescIdDesc(Long moradorId);

    // Ele já tem um código deste cupom que ainda não venceu?
    boolean existsByMoradorIdAndCupomIdAndVenceEmAfter(Long moradorId, Long cupomId, Instant agora);

    boolean existsByCodigo(String codigo);

    // Quantos pontos o morador já gastou na loja
    @Query("SELECT COALESCE(SUM(r.pontosGastos), 0L) FROM CupomResgatado r WHERE r.morador.id = :moradorId")
    long somarGastosDo(@Param("moradorId") Long moradorId);
}
