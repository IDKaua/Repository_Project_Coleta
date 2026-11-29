package com.coleta.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// O que as telas de perfil podem alterar, e NADA além disso.
//
// Campo que não vier (null) fica como está: o morador manda nome, e-mail e
// telefone; a cooperativa manda telefone e endereço. CPF/CNPJ, senha e tipo
// de conta não têm onde cair — não se trocam por aqui.
//
// O @Pattern ".*\\S.*" barra o texto em branco, mas deixa o null passar. É o
// que permite "não mexer" sem permitir "apagar".
public record AtualizarPerfilRequest(
        @Pattern(regexp = ".*\\S.*", message = "O nome não pode ficar vazio.")
        @Size(max = 100, message = "O nome pode ter no máximo 100 caracteres.")
        String nome,

        @Pattern(regexp = ".*\\S.*", message = "O e-mail não pode ficar vazio.")
        @Email(message = "E-mail inválido.")
        @Size(max = 120, message = "O e-mail pode ter no máximo 120 caracteres.")
        String email,

        // (82) 99999-9999 ou (82) 9999-9999, com ou sem a máscara
        @Pattern(regexp = "\\(?\\d{2}\\)?\\s?\\d{4,5}-?\\d{4}", message = "Telefone inválido.")
        String telefone,

        @Pattern(regexp = ".*\\S.*", message = "O endereço não pode ficar vazio.")
        @Size(max = 200, message = "O endereço pode ter no máximo 200 caracteres.")
        String endereco
) {
}
