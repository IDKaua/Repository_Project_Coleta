package com.coleta.backend.model;

import jakarta.persistence.GenerationType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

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
    // A etapa em que a coleta está. Gravada pelo código ("EM ANDAMENTO"), veja
    // StatusColeta e StatusColetaConverter
    private StatusColeta status;

    // Quando cada etapa começou, para o morador acompanhar a linha do tempo.
    // Coletas de antes destes campos ficam com eles nulos.
    private Instant solicitadaEm;
    private Instant atribuidaEm;
    private Instant coletadaEm;
    private Instant triagemIniciadaEm;
    private Instant destinadaEm;

    // Resultado da triagem, preenchido pela cooperativa ao concluir
    @Enumerated(EnumType.STRING)
    private DestinoColeta destino;
    private Double pesoKg;

    // CAMPOS DE COORDENADAS
    private Double latitude;
    private Double longitude;

    /* Dia e hora que o morador escolheu para a coleta. Antes iam escritos no
     * meio da descrição e se perdiam: o histórico mostrava "N/A" e o coletor
     * via um horário fixo. Coletas antigas ficam com os dois nulos. */
    private LocalDate dataAgendamento;
    private LocalTime horaAgendamento;

    // Quantos itens o morador disse que vai entregar. É o que define os
    // pontos da coleta. Coletas antigas têm o número só na descrição.
    private Integer quantidade;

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
    
    public StatusColeta getStatus() { return status; }
    public void setStatus(StatusColeta status) { this.status = status; }

    public Instant getSolicitadaEm() { return solicitadaEm; }
    public void setSolicitadaEm(Instant solicitadaEm) { this.solicitadaEm = solicitadaEm; }
    public Instant getAtribuidaEm() { return atribuidaEm; }
    public void setAtribuidaEm(Instant atribuidaEm) { this.atribuidaEm = atribuidaEm; }
    public Instant getColetadaEm() { return coletadaEm; }
    public void setColetadaEm(Instant coletadaEm) { this.coletadaEm = coletadaEm; }
    public Instant getTriagemIniciadaEm() { return triagemIniciadaEm; }
    public void setTriagemIniciadaEm(Instant triagemIniciadaEm) { this.triagemIniciadaEm = triagemIniciadaEm; }
    public Instant getDestinadaEm() { return destinadaEm; }
    public void setDestinadaEm(Instant destinadaEm) { this.destinadaEm = destinadaEm; }

    public DestinoColeta getDestino() { return destino; }
    public void setDestino(DestinoColeta destino) { this.destino = destino; }
    public Double getPesoKg() { return pesoKg; }
    public void setPesoKg(Double pesoKg) { this.pesoKg = pesoKg; }
    
    public String getTipoResiduo() { return tipoResiduo; }
    public void setTipoResiduo(String tipoResiduo) { this.tipoResiduo = tipoResiduo; }
    
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    // GETTERS E SETTERS DAS COORDENADAS
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public LocalDate getDataAgendamento() { return dataAgendamento; }
    public void setDataAgendamento(LocalDate dataAgendamento) { this.dataAgendamento = dataAgendamento; }

    public LocalTime getHoraAgendamento() { return horaAgendamento; }
    public void setHoraAgendamento(LocalTime horaAgendamento) { this.horaAgendamento = horaAgendamento; }

    public Integer getQuantidade() { return quantidade; }
    public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }
}