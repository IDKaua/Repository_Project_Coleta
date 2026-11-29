package com.coleta.backend.repository;

import com.coleta.backend.model.PontoDeEntrega;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PontoDeEntregaRepository extends JpaRepository<PontoDeEntrega, Long> {

    // Os pontos de uma cooperativa, para a lista do painel
    List<PontoDeEntrega> findByCooperativaIdOrderByNomeAsc(Long cooperativaId);

    // Todos, para o mapa: o morador pode levar a qualquer ponto
    List<PontoDeEntrega> findAllByOrderByNomeAsc();

    // Busca pelo id E pela cooperativa: o ponto de outra cooperativa não é achado
    Optional<PontoDeEntrega> findByIdAndCooperativaId(Long id, Long cooperativaId);

    long countByCooperativaId(Long cooperativaId);
}
