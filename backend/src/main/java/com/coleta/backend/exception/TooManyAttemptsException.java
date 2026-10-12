package com.coleta.backend.exception;

// Quando alguém passou do limite de tentativas (senha errada demais, cadastros
// demais). O GlobalExceptionHandler transforma em 429.
public class TooManyAttemptsException extends RuntimeException {

    public TooManyAttemptsException(String message) {
        super(message);
    }
}
