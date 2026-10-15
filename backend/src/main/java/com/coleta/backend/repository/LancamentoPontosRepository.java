package com.coleta.backend.repository;

import com.coleta.backend.model.LancamentoPontos;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LancamentoPontosRepository extends JpaRepository<LancamentoPontos, Long> {

    // A coleta já rendeu pontos? Evita creditar duas vezes
    boolean existsByColetaId(Long coletaId);

    // O morador já ganhou pontos alguma vez? Se não, leva o bônus da primeira
    boolean existsByMoradorId(Long moradorId);

    // O extrato, do mais recente para o mais antigo
    List<LancamentoPontos> findByMoradorIdOrderByCriadoEmDescIdDesc(Long moradorId);

    // Quantos pontos o morador já ganhou com coletas
    @Query("SELECT COALESCE(SUM(l.pontos), 0L) FROM LancamentoPontos l WHERE l.morador.id = :moradorId")
    long somarCreditosDo(@Param("moradorId") Long moradorId);
}
