package com.coleta.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

// Registra que uma cooperativa recusou uma coleta do mural.
// A recusa vale só para quem recusou: as outras continuam vendo a coleta.
// É reversível — a cooperativa pode trazer de volta pela seção "Recusadas".
@Entity
@Table(
    name = "coleta_recusada",
    // Cada cooperativa só recusa a mesma coleta uma vez
    uniqueConstraints = @UniqueConstraint(columnNames = { "coleta_id", "cooperativa_id" })
)
public class ColetaRecusada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "coleta_id")
    private Coleta coleta;

    @ManyToOne
    @JoinColumn(name = "cooperativa_id")
    private Cooperativa cooperativa;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Coleta getColeta() { return coleta; }
    public void setColeta(Coleta coleta) { this.coleta = coleta; }
    public Cooperativa getCooperativa() { return cooperativa; }
    public void setCooperativa(Cooperativa cooperativa) { this.cooperativa = cooperativa; }
}
