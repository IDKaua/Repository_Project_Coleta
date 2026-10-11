package com.coleta.backend.security;

import java.security.Principal;

/* O WebSocket identifica quem está do outro lado por um Principal.
 * Este embrulha o usuário lido do token para o rastreio saber quem publica e
 * quem está escutando. */
public record UsuarioPrincipal(UsuarioAutenticado usuario) implements Principal {

    @Override
    public String getName() {
        return String.valueOf(usuario.id());
    }
}
