package com.coleta.backend.repository;

import com.coleta.backend.model.ColetaRecusada;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ColetaRecusadaRepository extends JpaRepository<ColetaRecusada, Long> {

    // Usado para desfazer a recusa quando a cooperativa muda de ideia
    Optional<ColetaRecusada> findByColetaIdAndCooperativaId(Long coletaId, Long cooperativaId);

    boolean existsByColetaIdAndCooperativaId(Long coletaId, Long cooperativaId);

    // Chamado antes de apagar a coleta: sem isso a chave estrangeira barra o delete
    void deleteByColetaId(Long coletaId);
}
