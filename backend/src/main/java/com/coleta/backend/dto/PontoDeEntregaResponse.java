package com.coleta.backend.dto;

import com.coleta.backend.model.PontoDeEntrega;

import java.time.Instant;

// Um ponto de entrega como as telas recebem: da cooperativa, só o nome
public record PontoDeEntregaResponse(
        Long id,
        String nome,
        String endereco,
        Double latitude,
        Double longitude,
        int capacidadeKg,
        int ocupacao,
        Instant atualizadoEm,
        String cooperativa
) {

    public static PontoDeEntregaResponse de(PontoDeEntrega ponto) {
        return new PontoDeEntregaResponse(
                ponto.getId(),
                ponto.getNome(),
                ponto.getEndereco(),
                ponto.getLatitude(),
                ponto.getLongitude(),
                ponto.getCapacidadeKg(),
                ponto.getOcupacao(),
                ponto.getAtualizadoEm(),
                ponto.getCooperativa().getNome());
    }
}
