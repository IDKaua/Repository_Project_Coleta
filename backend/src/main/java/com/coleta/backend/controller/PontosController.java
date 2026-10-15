package com.coleta.backend.controller;

import com.coleta.backend.dto.ExtratoPontosResponse;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.PontosService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pontos")
public class PontosController {

    @Autowired
    private PontosService pontosService;

    // Saldo e extrato de quem está logado. Não há rota de creditar: os pontos
    // só nascem no servidor, quando uma coleta é finalizada.
    @GetMapping
    public ExtratoPontosResponse meusPontos(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return pontosService.extratoDo(eu.id());
    }
}
