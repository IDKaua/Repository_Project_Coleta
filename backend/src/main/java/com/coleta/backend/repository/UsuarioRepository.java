package com.coleta.backend.repository;

import com.coleta.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByDocumento(String documento);

<<<<<<< HEAD
    boolean existsByDocumento(String documento);

    boolean existsByEmail(String email);
=======
    /* Trava a linha do usuário até o fim da transação. Duas trocas na loja ao
     * mesmo tempo (dois cliques, duas abas) leriam o mesmo saldo e gastariam
     * os mesmos pontos duas vezes; travado, a segunda espera a primeira.
     *
     * SQL puro de propósito: pelo JPA a consulta junta as tabelas das
     * subclasses (morador, cooperativa) com LEFT JOIN, e o PostgreSQL não
     * aceita FOR UPDATE nesse caso. */
    @Query(value = "SELECT id FROM usuario WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<Long> travarParaTroca(@Param("id") Long id);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
}