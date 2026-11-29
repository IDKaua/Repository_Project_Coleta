package com.coleta.backend.controller;

import com.coleta.backend.security.UsuarioPrincipal;
import com.coleta.backend.service.ColetaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class RastreioController {

    @Autowired
    private ColetaService coletaService;

    /* Recebe a posição do coletor e repassa para quem está acompanhando.
     *
     * O Principal vem do aperto de mão, que lê o mesmo cookie do resto do
     * sistema. Só o coletor DESIGNADO para esta coleta pode publicar: antes,
     * qualquer um conectado mandava coordenada e o caminhão pulava para onde
     * essa pessoa quisesse na tela do morador.
     *
     * Devolver null descarta a mensagem sem avisar quem enviou — não vale dar
     * pista de qual id existe para quem está tentando adivinhar. */
    @MessageMapping("/rastreio/{coletaId}/atualizar")
    @SendTo("/topic/rastreio/{coletaId}")
    public CoordenadasDTO atualizarLocalizacao(@DestinationVariable String coletaId,
                                               CoordenadasDTO coordenadas,
                                               Principal remetente) {

        if (!(remetente instanceof UsuarioPrincipal principal)) {
            return null;
        }

        Long id = Long.valueOf(coletaId);

        if (!coletaService.podePublicarPosicao(id, principal.usuario().id())) {
            return null;
        }

        /* Grava antes de repassar. Sem isto a posição só existia na mensagem
           em trânsito: quem abrisse a tela depois via um mapa sem caminhão
           até o GPS do coletor mandar a próxima. */
        coletaService.gravarPosicao(id, coordenadas.getLat(), coordenadas.getLng());

        return coordenadas;
    }

    // Classe auxiliar (DTO) para mapear o formato do JSON que vem do React
    public static class CoordenadasDTO {
        private double lat;
        private double lng;

        public double getLat() {
            return lat;
        }

        public void setLat(double lat) {
            this.lat = lat;
        }

        public double getLng() {
            return lng;
        }

        public void setLng(double lng) {
            this.lng = lng;
        }
    }
}
