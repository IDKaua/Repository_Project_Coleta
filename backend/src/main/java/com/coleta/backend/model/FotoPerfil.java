package com.coleta.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

// A foto de perfil (ou o logotipo da cooperativa).
//
// Fica numa tabela à parte, e não como coluna em usuario, para a imagem não
// vir junto toda vez que o sistema carrega um usuário — o que acontece em
// quase toda requisição. O id é o mesmo do usuário dono: uma foto por pessoa.
@Entity
public class FotoPerfil {

    @Id
    private Long usuarioId;

    @Column(nullable = false)
    private byte[] conteudo;

    @Column(nullable = false)
    private String tipo;

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public byte[] getConteudo() { return conteudo; }
    public void setConteudo(byte[] conteudo) { this.conteudo = conteudo; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
}
