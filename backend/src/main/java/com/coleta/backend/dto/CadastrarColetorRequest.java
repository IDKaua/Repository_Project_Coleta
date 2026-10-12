package com.coleta.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// O que a cooperativa manda para pôr alguém na equipe: o CPF da pessoa, que já
// se cadastrou sozinha, e a placa do veículo, que é da cooperativa.
//
// Antes chegava num Map solto, e uma placa vazia passava direto para o banco —
// o morador ficava sem ter como conferir o caminhão que chegou.
public record CadastrarColetorRequest(
        @NotBlank(message = "Informe o CPF do coletor.")
        String documento,

        @NotBlank(message = "Informe a placa do veículo que este coletor vai usar.")
        @Size(max = 10, message = "Placa inválida.")
        String placaVeiculo
) {
}
