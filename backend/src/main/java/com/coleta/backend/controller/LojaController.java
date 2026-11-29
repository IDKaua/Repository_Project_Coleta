package com.coleta.backend.controller;

import com.coleta.backend.dto.CupomResgatadoResponse;
import com.coleta.backend.dto.CupomResponse;
import com.coleta.backend.security.UsuarioAutenticado;
import com.coleta.backend.service.LojaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/loja")
public class LojaController {

    @Autowired
    private LojaService lojaService;

    // A vitrine é pública: quem ainda não tem conta também vê o que pode ganhar
    @GetMapping("/cupons")
    public List<CupomResponse> vitrine() {
        return lojaService.vitrine().stream().map(CupomResponse::de).toList();
    }

    // Só o morador troca. O preço vem do cupom no banco, nunca da tela.
    @PostMapping("/cupons/{cupomId}/trocar")
    public CupomResgatadoResponse trocar(@AuthenticationPrincipal UsuarioAutenticado eu,
                                         @PathVariable Long cupomId) {
        return CupomResgatadoResponse.de(lojaService.trocar(eu.id(), cupomId));
    }

    @GetMapping("/meus-cupons")
    public List<CupomResgatadoResponse> meusCupons(@AuthenticationPrincipal UsuarioAutenticado eu) {
        return lojaService.cuponsDo(eu.id()).stream().map(CupomResgatadoResponse::de).toList();
    }
}
