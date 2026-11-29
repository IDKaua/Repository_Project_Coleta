package com.coleta.backend.dto;

import com.coleta.backend.model.Cupom;

// Um cupom da vitrine da loja. Aberto a qualquer visitante, logado ou não.
public record CupomResponse(
        Long id,
        String parceiro,
        String titulo,
        String descricao,
        int custo,
        int estoque,
        int validadeDias
) {

    public static CupomResponse de(Cupom cupom) {
        return new CupomResponse(
                cupom.getId(),
                cupom.getParceiro(),
                cupom.getTitulo(),
                cupom.getDescricao(),
                cupom.getCusto(),
                cupom.getEstoque(),
                cupom.getValidadeDias());
    }
}
