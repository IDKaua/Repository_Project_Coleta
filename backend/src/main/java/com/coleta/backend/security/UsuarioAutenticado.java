package com.coleta.backend.security;

// Quem está fazendo a requisição, lido do token.
//
// É isto que os Controllers vão usar no lugar do id que hoje vem na URL: o
// navegador não consegue forjar, porque o token é assinado pelo servidor.
public record UsuarioAutenticado(Long id, String tipo, String nome) {

    public boolean ehCooperativa() {
        return "COOPERATIVA".equals(tipo);
    }

    public boolean ehColetor() {
        return "COLETOR".equals(tipo);
    }

    public boolean ehMorador() {
        return "MORADOR".equals(tipo);
    }
}
