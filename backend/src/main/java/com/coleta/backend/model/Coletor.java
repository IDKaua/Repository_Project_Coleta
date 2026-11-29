package com.coleta.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Coletor extends Usuario {
    // A classe Coletor herda os atributos de Usuario.
    //
    // A placa é informada pela cooperativa, porque o veículo é dela. O morador
    // vê esta placa na tela de rastreio para conferir o caminhão que chegou.
    //
    // O campo cnh saiu: era gravado e nunca lido em lugar nenhum. A coluna
    // continua no banco, sem uso, porque o ddl-auto=update não apaga coluna.
    private String placaVeiculo;

    @ManyToOne
    @JoinColumn(name = "cooperativa_id")
    private Cooperativa cooperativa; // Relacionamento com a cooperativa à qual o coletor pertence

    public String getPlacaVeiculo() { return placaVeiculo; }
    public void setPlacaVeiculo(String placaVeiculo) { this.placaVeiculo = placaVeiculo; }
    public Cooperativa getCooperativa() { return cooperativa; }
    public void setCooperativa(Cooperativa cooperativa) { this.cooperativa = cooperativa; }
}
