package com.coleta.backend.exception;

// Quando o id pedido não existe no banco. O TratadorDeErros transforma em 404.
public class RecursoNaoEncontradoException extends RuntimeException {

    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}
