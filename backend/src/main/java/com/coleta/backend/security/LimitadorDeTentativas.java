package com.coleta.backend.security;

import com.coleta.backend.exception.TooManyAttemptsException;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/* Conta tentativas por chave (um CPF, um IP) e bloqueia quem passa do limite.
 *
 * Sem isto, um programa testava milhares de senhas seguidas no mesmo CPF até
 * acertar, ou criava milhares de contas falsas.
 *
 * Fica na memória do servidor: reiniciar zera os contadores, o que é aceitável
 * para o tamanho do projeto. Se um dia houver mais de uma instância do
 * back-end, cada uma terá os seus, e aí o certo é mover para o banco ou Redis. */
public class LimitadorDeTentativas {

    // Acima disto o mapa é varrido para jogar fora o que já venceu, para que uma
    // enxurrada de CPFs inventados não vá enchendo a memória
    private static final int TAMANHO_PARA_LIMPEZA = 10_000;

    private record Contagem(int tentativas, Instant inicio, Instant bloqueadoAte) {}

    private final int maximo;
    private final Duration janela;
    private final Duration bloqueio;
    private final Map<String, Contagem> contagens = new ConcurrentHashMap<>();

    /* Quem chega a `maximo` tentativas dentro de `janela` fica bloqueado por
       `bloqueio`, contado a partir da tentativa que estourou o limite. */
    public LimitadorDeTentativas(int maximo, Duration janela, Duration bloqueio) {
        this.maximo = maximo;
        this.janela = janela;
        this.bloqueio = bloqueio;
    }

    // Lança 429 se a chave estiver bloqueada. Chamar ANTES de fazer o trabalho.
    public void exigirLiberado(String chave) {
        Contagem contagem = contagens.get(chave);
        if (contagem == null || contagem.bloqueadoAte() == null) return;

        Duration falta = Duration.between(Instant.now(), contagem.bloqueadoAte());
        if (falta.isNegative() || falta.isZero()) {
            contagens.remove(chave, contagem);
            return;
        }

        // Arredonda para cima: faltando 30 segundos, diz 1 minuto, nunca 0
        long minutos = (falta.toSeconds() + 59) / 60;
        throw new TooManyAttemptsException("Muitas tentativas. Tente novamente em "
                + minutos + (minutos == 1 ? " minuto." : " minutos."));
    }

    public void registrar(String chave) {
        Instant agora = Instant.now();

        contagens.compute(chave, (k, atual) -> {
            if (atual == null || atual.inicio().plus(janela).isBefore(agora)) {
                atual = new Contagem(0, agora, null);
            }

            int tentativas = atual.tentativas() + 1;
            Instant bloqueadoAte = tentativas >= maximo ? agora.plus(bloqueio) : null;
            return new Contagem(tentativas, atual.inicio(), bloqueadoAte);
        });

        if (contagens.size() > TAMANHO_PARA_LIMPEZA) {
            limparVencidos(agora);
        }
    }

    // Login certo apaga o histórico de erros daquele CPF
    public void zerar(String chave) {
        contagens.remove(chave);
    }

    private void limparVencidos(Instant agora) {
        contagens.entrySet().removeIf(entrada -> {
            Contagem c = entrada.getValue();
            Instant fim = c.bloqueadoAte() != null ? c.bloqueadoAte() : c.inicio().plus(janela);
            return fim.isBefore(agora);
        });
    }
}
