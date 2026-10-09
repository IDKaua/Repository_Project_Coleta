package com.coleta.backend.exception;

// Quando o usuário existe mas a senha não confere. O TratadorDeErros transforma
// em 401. É diferente de "não encontrado": o 404 fica para quem nem existe.
public class CredenciaisInvalidasException extends RuntimeException {

    public CredenciaisInvalidasException(String mensagem) {
        super(mensagem);
    }
}
