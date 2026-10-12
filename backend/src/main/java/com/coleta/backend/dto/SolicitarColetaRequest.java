package com.coleta.backend.dto;

// O que a tela de solicitar coleta pode mandar, e NADA além disso.
//
// Antes a rota recebia a entidade Coleta inteira. Com um "id" no JSON, o save()
// do JPA fazia UPDATE na coleta de outra pessoa e ela passava a ser do
// atacante. E dava para preencher a cooperativa, o coletor e a posição do
// caminhão: a coleta já nascia aceita, sem passar pelo mural.
//
// Quem atende, o status e o rastreio são decididos no servidor, nunca aqui.
// Campo novo no pedido? Acrescente aqui E no ColetaService.
public record SolicitarColetaRequest(
        String nome,
        String endereco,
        String telefone,
        String tipoResiduo,
        String descricao,
        Double latitude,
        Double longitude
) {
}
