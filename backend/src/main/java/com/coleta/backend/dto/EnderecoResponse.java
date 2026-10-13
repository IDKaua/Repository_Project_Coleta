package com.coleta.backend.dto;

import com.coleta.backend.model.Endereco;

// O que a tela recebe de um endereço salvo. Fica de fora o dono: a entidade
// levaria o usuário inteiro junto, com CPF e senha em hash.
public record EnderecoResponse(
        Long id,
        String tipo,
        String nome,
        String rua,
        String numero,
        String bairro,
        String cidade,
        String uf,
        String telefone
) {

    public static EnderecoResponse de(Endereco endereco) {
        return new EnderecoResponse(
                endereco.getId(),
                endereco.getTipo(),
                endereco.getNome(),
                endereco.getRua(),
                endereco.getNumero(),
                endereco.getBairro(),
                endereco.getCidade(),
                endereco.getUf(),
                endereco.getTelefone());
    }
}
