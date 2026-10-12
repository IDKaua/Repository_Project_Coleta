package com.coleta.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// O que a tela de solicitar coleta pode mandar, e NADA além disso.
//
// Antes a rota recebia a entidade Coleta inteira. Com um "id" no JSON, o save()
// do JPA fazia UPDATE na coleta de outra pessoa e ela passava a ser do
// atacante. E dava para preencher a cooperativa, o coletor e a posição do
// caminhão: a coleta já nascia aceita, sem passar pelo mural.
//
// Quem atende, o status e o rastreio são decididos no servidor, nunca aqui.
// Campo novo no pedido? Acrescente aqui E no ColetaService.
//
// Endereço, tipo e coordenadas são obrigatórios: sem eles a coleta aparece no
// mural das cooperativas sem dizer onde nem o quê, e o mapa delas quebra.
public record SolicitarColetaRequest(
        @Size(max = 100, message = "O nome pode ter no máximo 100 caracteres.")
        String nome,

        @NotBlank(message = "Informe o endereço da coleta.")
        @Size(max = 300, message = "O endereço pode ter no máximo 300 caracteres.")
        String endereco,

        @Size(max = 20, message = "Telefone inválido.")
        String telefone,

        @NotBlank(message = "Informe o tipo de resíduo.")
        @Size(max = 100, message = "O tipo de resíduo pode ter no máximo 100 caracteres.")
        String tipoResiduo,

        @Size(max = 500, message = "A descrição pode ter no máximo 500 caracteres.")
        String descricao,

        @NotNull(message = "Marque no mapa o local da coleta.")
        @DecimalMin(value = "-90", message = "Latitude inválida.")
        @DecimalMax(value = "90", message = "Latitude inválida.")
        Double latitude,

        @NotNull(message = "Marque no mapa o local da coleta.")
        @DecimalMin(value = "-180", message = "Longitude inválida.")
        @DecimalMax(value = "180", message = "Longitude inválida.")
        Double longitude
) {
}
