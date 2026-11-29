package com.coleta.backend.repository;

import com.coleta.backend.model.FotoPerfil;
import org.springframework.data.jpa.repository.JpaRepository;

// O id é o do usuário dono, então findById(usuarioId) já acha a foto dele
public interface FotoPerfilRepository extends JpaRepository<FotoPerfil, Long> {
}
