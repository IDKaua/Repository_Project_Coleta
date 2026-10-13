package com.coleta.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import java.time.Instant;

// Uma foto do material, anexada pelo morador ao pedir a coleta. Ajuda a
// cooperativa a decidir se aceita e o coletor a saber o que vai buscar.
//
// A imagem fica no próprio banco, e não numa pasta do servidor: o grupo roda o
// back-end cada um na sua máquina, apontando para o mesmo banco. Numa pasta, a
// foto só existiria no computador de quem recebeu o upload.
//
// Nunca carregue uma lista destas entidades: cada uma traz a imagem inteira.
// Para saber quais fotos uma coleta tem, use as consultas de id do repositório.
@Entity
public class FotoColeta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "coleta_id", nullable = false)
    private Coleta coleta;

    // Os bytes da imagem, já conferidos: só JPEG, PNG ou WebP chegam aqui
    @Column(nullable = false)
    private byte[] conteudo;

    // image/jpeg, image/png ou image/webp — o que vai no Content-Type ao servir
    @Column(nullable = false)
    private String tipo;

    private Instant enviadaEm;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Coleta getColeta() { return coleta; }
    public void setColeta(Coleta coleta) { this.coleta = coleta; }
    public byte[] getConteudo() { return conteudo; }
    public void setConteudo(byte[] conteudo) { this.conteudo = conteudo; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public Instant getEnviadaEm() { return enviadaEm; }
    public void setEnviadaEm(Instant enviadaEm) { this.enviadaEm = enviadaEm; }
}
