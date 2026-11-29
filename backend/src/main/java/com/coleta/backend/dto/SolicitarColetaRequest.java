package com.coleta.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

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

        // Define os pontos da coleta, por isso tem limite
        @NotNull(message = "Informe a quantidade de itens.")
        @Min(value = 1, message = "A quantidade mínima é 1 item.")
        @Max(value = 100, message = "A quantidade máxima é 100 itens por coleta.")
        Integer quantidade,

        @NotNull(message = "Marque no mapa o local da coleta.")
        @DecimalMin(value = "-90", message = "Latitude inválida.")
        @DecimalMax(value = "90", message = "Latitude inválida.")
        Double latitude,

        @NotNull(message = "Marque no mapa o local da coleta.")
        @DecimalMin(value = "-180", message = "Longitude inválida.")
        @DecimalMax(value = "180", message = "Longitude inválida.")
        Double longitude,

        // Chegam como "2026-05-15" e "14:30". Que não estejam no passado é
        // conferido no ColetaService, no fuso de Maceió.
        @NotNull(message = "Informe a data da coleta.")
        LocalDate dataAgendamento,

        @NotNull(message = "Informe a hora da coleta.")
        LocalTime horaAgendamento
) {
}
