package com.coleta.backend.dto;

import com.coleta.backend.model.DestinoColeta;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

// O que a cooperativa informa ao fim da triagem
public record ConcluirTriagemRequest(
        // RECICLAGEM, REUSO ou DESCARTE_ESPECIAL
        @NotNull(message = "Escolha o destino do material.")
        DestinoColeta destino,

        // Opcional: nem toda cooperativa pesa o material
        @DecimalMin(value = "0.1", message = "O peso precisa ser maior que zero.")
        @DecimalMax(value = "10000", message = "O peso máximo é 10.000 kg.")
        Double pesoKg
) {
}
