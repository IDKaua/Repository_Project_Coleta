package com.coleta.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// O que a cooperativa manda ao cadastrar ou editar um ponto de entrega.
// A cooperativa dona vem do token, nunca daqui.
public record PontoDeEntregaRequest(
        @NotBlank(message = "Dê um nome ao ponto, ex.: PEV Centro.")
        @Size(max = 80, message = "O nome pode ter no máximo 80 caracteres.")
        String nome,

        @NotBlank(message = "Informe o endereço do ponto.")
        @Size(max = 200, message = "O endereço pode ter no máximo 200 caracteres.")
        String endereco,

        @NotNull(message = "Marque no mapa onde fica o ponto.")
        @DecimalMin(value = "-90", message = "Latitude inválida.")
        @DecimalMax(value = "90", message = "Latitude inválida.")
        Double latitude,

        @NotNull(message = "Marque no mapa onde fica o ponto.")
        @DecimalMin(value = "-180", message = "Longitude inválida.")
        @DecimalMax(value = "180", message = "Longitude inválida.")
        Double longitude,

        @NotNull(message = "Informe a capacidade em kg.")
        @Min(value = 1, message = "A capacidade mínima é 1 kg.")
        @Max(value = 100000, message = "A capacidade máxima é 100.000 kg.")
        Integer capacidadeKg,

        @NotNull(message = "Informe a ocupação atual.")
        @Min(value = 0, message = "A ocupação vai de 0 a 100%.")
        @Max(value = 100, message = "A ocupação vai de 0 a 100%.")
        Integer ocupacao
) {
}
