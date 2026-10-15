package com.coleta.backend.dto;

import com.coleta.backend.model.Coleta;

import java.time.Instant;
import java.util.List;

/* O que o mapa operacional mostra.
 *
 * Os pontos de entrega são de todos. Os caminhões, só da cooperativa que está
 * olhando: a posição do coletor e o endereço do morador não são para o
 * público. Para morador e coletor, a lista de caminhões vem vazia. */
public record MapaResponse(List<PontoDeEntregaResponse> pontosDeEntrega, List<Caminhao> caminhoes) {

    /* Um coletor com coleta em andamento. A posição é a última que o GPS
     * dele mandou; fica nula enquanto ele não inicia a rota, e aí o caminhão
     * aparece na lista mas não no mapa. */
    public record Caminhao(
            Long coletaId,
            String coletor,
            String placaVeiculo,
            Double latitude,
            Double longitude,
            Instant posicaoEm,
            String destino,
            Instant atribuidaEm
    ) {

        public static Caminhao de(Coleta coleta) {
            return new Caminhao(
                    coleta.getId(),
                    coleta.getColetor() == null ? null : coleta.getColetor().getNome(),
                    coleta.getColetor() == null ? null : coleta.getColetor().getPlacaVeiculo(),
                    coleta.getRastreioLatitude(),
                    coleta.getRastreioLongitude(),
                    coleta.getRastreioAtualizadoEm(),
                    coleta.getEndereco(),
                    coleta.getAtribuidaEm());
        }
    }
}
