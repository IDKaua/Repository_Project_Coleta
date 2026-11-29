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

// Um ponto de entrega voluntária (PEV): o contêiner onde o morador pode
// deixar o lixo eletrônico sem pedir coleta. Cada um é de uma cooperativa,
// que cadastra no painel e atualiza a ocupação.
//
// Antes os pontos do mapa e da lista do painel eram fixos no front
// (dadosMapa.js e CONTEINERES_DE_EXEMPLO), inventados para demonstração.
@Entity
@Table(name = "ponto_de_entrega")
public class PontoDeEntrega {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "cooperativa_id", nullable = false)
    private Cooperativa cooperativa;

    // Como o ponto aparece no mapa, ex.: "PEV Centro"
    @Column(nullable = false)
    private String nome;

    @Column(nullable = false)
    private String endereco;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private int capacidadeKg;

    // Quanto do contêiner está cheio, de 0 a 100
    @Column(nullable = false)
    private int ocupacao;

    // Última vez que a cooperativa mexeu no ponto (ocupação, endereço...)
    @Column(nullable = false)
    private Instant atualizadoEm;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Cooperativa getCooperativa() { return cooperativa; }
    public void setCooperativa(Cooperativa cooperativa) { this.cooperativa = cooperativa; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getEndereco() { return endereco; }
    public void setEndereco(String endereco) { this.endereco = endereco; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public int getCapacidadeKg() { return capacidadeKg; }
    public void setCapacidadeKg(int capacidadeKg) { this.capacidadeKg = capacidadeKg; }
    public int getOcupacao() { return ocupacao; }
    public void setOcupacao(int ocupacao) { this.ocupacao = ocupacao; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
    public void setAtualizadoEm(Instant atualizadoEm) { this.atualizadoEm = atualizadoEm; }
}
