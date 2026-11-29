package com.coleta.backend.exception;

// Login que não confere. O GlobalExceptionHandler transforma em 401. Vale tanto
// para senha errada quanto para CPF/CNPJ que nem existe: respostas diferentes
// contariam a qualquer um quais documentos têm conta.
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException(String message) {
        super(message);
    }
}
