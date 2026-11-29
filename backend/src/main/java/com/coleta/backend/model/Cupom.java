package com.coleta.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

// Um cupom da loja: o que o morador recebe ao trocar pontos.
// O catálogo é fixo e nasce no CatalogoDeCupons; aqui no banco fica o estoque,
// que diminui a cada troca e precisa sobreviver a um reinício do servidor.
@Entity
public class Cupom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Identifica o cupom no catálogo, para não cadastrar o mesmo duas vezes
    @Column(nullable = false, unique = true)
    private String chave;

    // Nome da empresa parceira, igual ao da seção de parceiros da Home
    @Column(nullable = false)
    private String parceiro;

    @Column(nullable = false)
    private String titulo;

    private String descricao;

    // Quantos pontos custa
    @Column(nullable = false)
    private int custo;

    // Quantos ainda podem ser trocados
    @Column(nullable = false)
    private int estoque;

    // Por quantos dias o código vale depois da troca
    @Column(nullable = false)
    private int validadeDias;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getChave() { return chave; }
    public void setChave(String chave) { this.chave = chave; }
    public String getParceiro() { return parceiro; }
    public void setParceiro(String parceiro) { this.parceiro = parceiro; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public int getCusto() { return custo; }
    public void setCusto(int custo) { this.custo = custo; }
    public int getEstoque() { return estoque; }
    public void setEstoque(int estoque) { this.estoque = estoque; }
    public int getValidadeDias() { return validadeDias; }
    public void setValidadeDias(int validadeDias) { this.validadeDias = validadeDias; }
}
