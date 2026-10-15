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

// Um cupom que o morador trocou por pontos, com o código para usar no parceiro.
// Também é a saída de pontos do extrato: o saldo é o que entrou pelas coletas
// (LancamentoPontos) menos o que foi gasto aqui.
@Entity
@Table(name = "cupom_resgatado")
public class CupomResgatado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario morador;

    @ManyToOne(optional = false)
    @JoinColumn(name = "cupom_id", nullable = false)
    private Cupom cupom;

    // O que a pessoa mostra no parceiro, ex.: NATURA-7K3P-Q9XF
    @Column(nullable = false, unique = true)
    private String codigo;

    // Guardado à parte do custo do cupom: se o preço mudar, o extrato não muda
    @Column(nullable = false)
    private int pontosGastos;

    @Column(nullable = false)
    private Instant resgatadoEm;

    @Column(nullable = false)
    private Instant venceEm;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Usuario getMorador() { return morador; }
    public void setMorador(Usuario morador) { this.morador = morador; }
    public Cupom getCupom() { return cupom; }
    public void setCupom(Cupom cupom) { this.cupom = cupom; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public int getPontosGastos() { return pontosGastos; }
    public void setPontosGastos(int pontosGastos) { this.pontosGastos = pontosGastos; }
    public Instant getResgatadoEm() { return resgatadoEm; }
    public void setResgatadoEm(Instant resgatadoEm) { this.resgatadoEm = resgatadoEm; }
    public Instant getVenceEm() { return venceEm; }
    public void setVenceEm(Instant venceEm) { this.venceEm = venceEm; }
}
