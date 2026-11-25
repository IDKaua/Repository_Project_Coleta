package com.coleta.backend.dto;

import com.coleta.backend.model.Coletor;

// O que a cooperativa vê de cada pessoa da equipe, e o coletor vê de si mesmo.
//
// O CPF fica porque é com ele que a cooperativa identifica quem contratou.
// Saem o endereço de casa do coletor e a cooperativa inteira que vinha
// pendurada nele.
public record ColetorResponse(
        Long id,
        String nome,
        String documento,
        String email,
        String placaVeiculo,
        String cooperativaNome
) {

    public static ColetorResponse de(Coletor coletor) {
        return new ColetorResponse(
                coletor.getId(),
                coletor.getNome(),
                coletor.getDocumento(),
                coletor.getEmail(),
                coletor.getPlacaVeiculo(),
                coletor.getCooperativa() == null ? null : coletor.getCooperativa().getNome());
    }
}
