package com.coleta.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

// Uma linha do extrato de pontos do morador. O saldo é a soma delas.
//
// Antes os pontos ficavam no localStorage do navegador: trocar de computador
// zerava o saldo, e qualquer um editava o número no console.
//
// O id da coleta é um número solto, sem chave estrangeira, de propósito: a
// cooperativa pode excluir uma coleta já concluída, e os pontos que o morador
// ganhou com ela continuam dele. O "unique" garante um crédito por coleta.
@Entity
@Table(name = "lancamento_pontos")
public class LancamentoPontos {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario morador;

    @Column(nullable = false, unique = true)
    private Long coletaId;

    @Column(nullable = false)
    private int pontos;

    // "Coleta #102 concluída (Bônus 1ª Coleta)", como aparece no extrato
    private String descricao;

    @Column(nullable = false)
    private Instant criadoEm;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Usuario getMorador() { return morador; }
    public void setMorador(Usuario morador) { this.morador = morador; }
    public Long getColetaId() { return coletaId; }
    public void setColetaId(Long coletaId) { this.coletaId = coletaId; }
    public int getPontos() { return pontos; }
    public void setPontos(int pontos) { this.pontos = pontos; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public Instant getCriadoEm() { return criadoEm; }
    public void setCriadoEm(Instant criadoEm) { this.criadoEm = criadoEm; }
}
