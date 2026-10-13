package com.coleta.backend.repository;

import com.coleta.backend.model.Endereco;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EnderecoRepository extends JpaRepository<Endereco, Long> {

    List<Endereco> findByUsuarioIdOrderByIdAsc(Long usuarioId);

    // Busca pelo id E pelo dono: o endereço de outra pessoa simplesmente não é achado
    Optional<Endereco> findByIdAndUsuarioId(Long id, Long usuarioId);

    long countByUsuarioId(Long usuarioId);
}
