package com.coleta.backend.exception;

// Quando o id pedido não existe no banco. O GlobalExceptionHandler transforma em 404.
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
