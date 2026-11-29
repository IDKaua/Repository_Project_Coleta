package com.coleta.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// O que a tela de cadastro pode mandar, e NADA além disso.
//
// Antes a rota recebia a entidade Usuario inteira, e o Spring preenchia
// qualquer campo que viesse no JSON — inclusive o id. Com id preenchido, o
// save() do JPA faz UPDATE em vez de INSERT: bastava mandar "id": 5 para trocar
// o CPF e a senha da conta 5 e entrar no lugar da pessoa.
//
// Aqui não existe campo id, então um "id" no JSON é simplesmente ignorado.
// Campo novo no cadastro? Acrescente aqui E no UsuarioService.
//
// As regras abaixo são as mesmas da tela de cadastro. A tela confere para
// ajudar quem digita; aqui é que vale de verdade, porque dá para chamar a API
// sem passar pela tela. Se mudar uma regra lá, mude aqui também.
public record CadastroRequest(
        @NotBlank(message = "Informe o nome.")
        @Size(max = 100, message = "O nome pode ter no máximo 100 caracteres.")
        String nome,

        @NotBlank(message = "Informe o e-mail.")
        @Email(message = "E-mail inválido.")
        @Size(max = 120, message = "O e-mail pode ter no máximo 120 caracteres.")
        String email,

        // CPF ou CNPJ, com ou sem a máscara. Qual dos dois o tipo exige é o
        // UsuarioService que confere.
        @NotBlank(message = "Informe o CPF ou o CNPJ.")
        String documento,

        @NotBlank(message = "Informe o telefone.")
        @Size(max = 20, message = "Telefone inválido.")
        String telefone,

        // O máximo de 72 é do BCrypt: ele ignora o que passar disso
        @NotBlank(message = "Informe a senha.")
        @Size(min = 6, max = 72, message = "A senha deve ter entre 6 e 72 caracteres.")
        String senha,

        String tipoUsuario,

        @NotBlank(message = "Informe o CEP.")
        @Pattern(regexp = "\\d{5}-?\\d{3}", message = "CEP inválido.")
        String cep,

        @Size(max = 100, message = "A rua pode ter no máximo 100 caracteres.")
        String rua,

        @Size(max = 10, message = "O número pode ter no máximo 10 caracteres.")
        String numero,

        @Size(max = 60, message = "O bairro pode ter no máximo 60 caracteres.")
        String bairro,

        @NotBlank(message = "Informe a cidade.")
        @Size(max = 60, message = "A cidade pode ter no máximo 60 caracteres.")
        String cidade,

        @NotBlank(message = "Informe o estado.")
        @Pattern(regexp = "[A-Za-z]{2}", message = "Estado inválido: use a sigla, como AL.")
        String estado,

        @Size(max = 100, message = "O complemento pode ter no máximo 100 caracteres.")
        String complemento,

        @NotBlank(message = "Informe o endereço.")
        @Size(max = 200, message = "O endereço pode ter no máximo 200 caracteres.")
        String endereco
) {
}
