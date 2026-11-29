package com.coleta.backend.service;

import com.coleta.backend.model.Cupom;
import com.coleta.backend.repository.CupomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/* Os cupons da loja. São fixos: para mudar o catálogo, mude esta lista.
 *
 * DEMONSTRAÇÃO: as empresas são as da seção de parceiros da Home, mas não há
 * acordo real com elas. Os códigos gerados não valem nas lojas de verdade.
 *
 * Ao subir, cadastra no banco os que ainda não existem, pela chave. Os que já
 * existem ficam como estão: o estoque deles foi sendo gasto e não pode voltar
 * ao valor inicial a cada reinício. Para repor o estoque de um cupom, altere
 * direto no banco. */
@Component
public class CatalogoDeCupons {

    private record Definicao(String chave, String parceiro, String titulo, String descricao,
                             int custo, int estoque, int validadeDias) {
    }

    // A primeira parte da chave vira o começo do código: natura-15 -> NATURA-XXXX-XXXX
    private static final List<Definicao> CATALOGO = List.of(
            new Definicao("shopee-frete", "Shopee", "Frete grátis",
                    "Frete grátis em uma compra acima de R$ 39 no app.", 250, 50, 15),
            new Definicao("natura-15", "Natura", "15% de desconto",
                    "Em qualquer produto da linha Ekos, nas lojas ou no site.", 400, 30, 30),
            new Definicao("ca-20", "C&A", "R$ 20 de desconto",
                    "Em compras acima de R$ 120, em lojas físicas.", 500, 25, 30),
            new Definicao("walmart-30", "Walmart", "R$ 30 em compras",
                    "Desconto em compras de supermercado acima de R$ 150.", 600, 20, 30),
            new Definicao("senai-20", "SESI SENAI", "20% em curso livre",
                    "Desconto na matrícula de um curso livre presencial.", 700, 15, 60),
            new Definicao("nestle-kit", "Nestlé", "Kit de chocolates",
                    "Um kit de chocolates para retirar em loja parceira.", 800, 10, 20),
            new Definicao("grau-10", "Grau", "10% na matrícula",
                    "Desconto na matrícula de um curso técnico.", 900, 5, 60)
    );

    @Autowired
    private CupomRepository cupomRepository;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void cadastrarCuponsQueFaltam() {
        for (Definicao definicao : CATALOGO) {
            if (cupomRepository.existsByChave(definicao.chave())) continue;

            Cupom cupom = new Cupom();
            cupom.setChave(definicao.chave());
            cupom.setParceiro(definicao.parceiro());
            cupom.setTitulo(definicao.titulo());
            cupom.setDescricao(definicao.descricao());
            cupom.setCusto(definicao.custo());
            cupom.setEstoque(definicao.estoque());
            cupom.setValidadeDias(definicao.validadeDias());
            cupomRepository.save(cupom);
        }
    }
}
