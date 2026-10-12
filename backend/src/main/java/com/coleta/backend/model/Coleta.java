package com.coleta.backend.model;

import jakarta.persistence.GenerationType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Entity;

@Entity
public class Coleta {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String nome;
    private String endereco;
    private String telefone;
    private String tipoResiduo;
    private String descricao;
    private String status; // PENDENTE, EM ANDAMENTO, COLETADO

    // CAMPOS DE COORDENADAS
    private Double latitude;
    private Double longitude;

    @ManyToOne
    @JoinColumn(name = "usuario_id")
    private Usuario morador;

    @ManyToOne
    @JoinColumn(name = "coletor_id")
    private Coletor coletor;

    // A cooperativa que aceitou esta coleta. Fica NULA enquanto ela está no mural,
    // disponível para qualquer cooperativa aceitar. A primeira que aceitar vira dona.
    @ManyToOne
    @JoinColumn(name = "cooperativa_id")
    private Cooperativa cooperativa;

    /* Última posição conhecida do caminhão, gravada a cada atualização do GPS.
     *
     * É diferente de latitude/longitude acima, que são o DESTINO — o endereço
     * do morador. Estas aqui são onde o coletor está agora.
     *
     * Antes a posição só existia na mensagem em trânsito: o morador recarregava
     * a página e o caminhão sumia até o GPS do coletor mandar a próxima. */
    private Double rastreioLatitude;
    private Double rastreioLongitude;
    private java.time.Instant rastreioAtualizadoEm;

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    
    public String getEndereco() { return endereco; }
    public void setEndereco(String endereco) { this.endereco = endereco; }
    
    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }
    
    public Usuario getMorador() { return morador; }
    public void setMorador(Usuario morador) { this.morador = morador; }
    
    public Coletor getColetor() { return coletor; }
    public void setColetor(Coletor coletor) { this.coletor = coletor; }
    public Double getRastreioLatitude() { return rastreioLatitude; }
    public void setRastreioLatitude(Double rastreioLatitude) { this.rastreioLatitude = rastreioLatitude; }
    public Double getRastreioLongitude() { return rastreioLongitude; }
    public void setRastreioLongitude(Double rastreioLongitude) { this.rastreioLongitude = rastreioLongitude; }
    public java.time.Instant getRastreioAtualizadoEm() { return rastreioAtualizadoEm; }
    public void setRastreioAtualizadoEm(java.time.Instant rastreioAtualizadoEm) { this.rastreioAtualizadoEm = rastreioAtualizadoEm; }
    public Cooperativa getCooperativa() { return cooperativa; }
    public void setCooperativa(Cooperativa cooperativa) { this.cooperativa = cooperativa; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public String getTipoResiduo() { return tipoResiduo; }
    public void setTipoResiduo(String tipoResiduo) { this.tipoResiduo = tipoResiduo; }
    
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    // GETTERS E SETTERS DAS COORDENADAS
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}