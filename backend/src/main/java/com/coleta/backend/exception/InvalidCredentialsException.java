package com.coleta.backend.exception;

// Quando o usuário existe mas a senha não confere. O GlobalExceptionHandler transforma
// em 401. É diferente de "não encontrado": o 404 fica para quem nem existe.
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException(String message) {
        super(message);
    }
}
