package com.coleta.backend.exception;

// Quando o pedido faz sentido mas esbarra numa regra do sistema, tipo o morador
// que já tem uma coleta em andamento. O GlobalExceptionHandler transforma em 400.
public class BusinessRuleException extends RuntimeException {

    public BusinessRuleException(String message) {
        super(message);
    }
}
