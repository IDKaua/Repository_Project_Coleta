package com.coleta.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// O que o formulário de "Meus Endereços" pode mandar, e NADA além disso.
//
// Sem id e sem dono: o id vem da URL e o dono vem do token. Um "id" ou um
// "usuario" no JSON não têm onde cair.
//
// As regras são as mesmas do validacoesEnderecos.js. A tela confere para
// ajudar quem digita; aqui é que vale de verdade. Mudou lá, mude aqui.
public record EnderecoRequest(
        @NotBlank(message = "Informe o tipo do endereço.")
        @Size(max = 40, message = "O tipo pode ter no máximo 40 caracteres.")
        String tipo,

        @Size(max = 80, message = "O nome pode ter no máximo 80 caracteres.")
        @Pattern(regexp = "[^0-9]*", message = "O nome não pode ter números.")
        String nome,

        @NotBlank(message = "Informe a rua.")
        @Size(max = 100, message = "A rua pode ter no máximo 100 caracteres.")
        String rua,

        @NotBlank(message = "Informe o número.")
        @Size(max = 10, message = "O número pode ter no máximo 10 caracteres.")
        String numero,

        @NotBlank(message = "Informe o bairro.")
        @Size(max = 60, message = "O bairro pode ter no máximo 60 caracteres.")
        String bairro,

        @NotBlank(message = "Informe a cidade.")
        @Size(max = 60, message = "A cidade pode ter no máximo 60 caracteres.")
        @Pattern(regexp = "[^0-9]*", message = "A cidade não pode ter números.")
        String cidade,

        // Só as 27 siglas que existem, como a lista do constants/estados.js
        @NotBlank(message = "Informe a UF.")
        @Pattern(regexp = "AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO",
                message = "UF inválida.")
        String uf,

        // Opcional. Vazio passa; preenchido, tem de ser um telefone
        @Pattern(regexp = "|\\(?\\d{2}\\)?\\s?\\d{4,5}-?\\d{4}", message = "Telefone inválido.")
        String telefone
) {
}
