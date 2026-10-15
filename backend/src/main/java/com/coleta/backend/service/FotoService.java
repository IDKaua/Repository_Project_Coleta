package com.coleta.backend.service;

import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.FotoColeta;
import com.coleta.backend.model.FotoPerfil;
import com.coleta.backend.model.StatusColeta;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.FotoColetaRepository;
import com.coleta.backend.repository.FotoPerfilRepository;
import com.coleta.backend.repository.UsuarioRepository;
import com.coleta.backend.security.UsuarioAutenticado;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Fotos das coletas e fotos de perfil: quem pode enviar, quem pode ver.
@Service
public class FotoService {

    // O mesmo limite da tela de solicitação (UploadFotos.jsx)
    public static final int MAXIMO_POR_COLETA = 3;

    @Autowired
    private FotoColetaRepository fotoColetaRepository;

    @Autowired
    private FotoPerfilRepository fotoPerfilRepository;

    @Autowired
    private ColetaRepository coletaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ColetaService coletaService;

    // ----- Fotos da coleta -----

    /* Anexa fotos a uma coleta. Só o morador que pediu, e só enquanto ela está
     * no mural (PENDENTE e sem cooperativa): depois de aceita, a cooperativa
     * decidiu olhando as fotos que havia, e elas não mudam mais. */
    @Transactional
    public List<Long> anexarAColeta(Long coletaId, Long moradorId, List<MultipartFile> arquivos) {
        Coleta coleta = coletaRepository.findById(coletaId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Coleta não encontrada!"));

        if (coleta.getMorador() == null || !coleta.getMorador().getId().equals(moradorId)) {
            throw new BusinessRuleException("Esta coleta não é sua.");
        }

        if (coleta.getCooperativa() != null || coleta.getStatus() != StatusColeta.PENDENTE) {
            throw new BusinessRuleException("Esta coleta já foi aceita: não dá mais para anexar fotos.");
        }

        if (arquivos == null || arquivos.isEmpty()) {
            throw new BusinessRuleException("Nenhuma imagem foi enviada.");
        }

        if (fotoColetaRepository.countByColetaId(coletaId) + arquivos.size() > MAXIMO_POR_COLETA) {
            throw new BusinessRuleException("Cada coleta aceita no máximo " + MAXIMO_POR_COLETA + " fotos.");
        }

        // Confere todas antes de gravar a primeira: ou entram todas, ou nenhuma
        List<Imagens.Imagem> imagens = arquivos.stream().map(Imagens::ler).toList();

        List<Long> ids = new ArrayList<>();
        for (Imagens.Imagem imagem : imagens) {
            FotoColeta foto = new FotoColeta();
            foto.setColeta(coleta);
            foto.setConteudo(imagem.conteudo());
            foto.setTipo(imagem.tipo());
            foto.setEnviadaEm(Instant.now());

            ids.add(fotoColetaRepository.save(foto).getId());
        }

        return ids;
    }

    /* Os ids das fotos de cada coleta da lista, numa consulta só. Coleta sem
     * foto não aparece no mapa: quem chama usa getOrDefault. */
    public Map<Long, List<Long>> idsDasFotos(Collection<Long> coletaIds) {
        Map<Long, List<Long>> porColeta = new HashMap<>();
        if (coletaIds.isEmpty()) return porColeta;

        for (Object[] par : fotoColetaRepository.idsDasFotos(coletaIds)) {
            porColeta.computeIfAbsent((Long) par[0], id -> new ArrayList<>()).add((Long) par[1]);
        }

        return porColeta;
    }

    /* Uma foto, para exibir. Veem as mesmas pessoas que acompanham a coleta
     * (morador, coletor designado e cooperativa dona) e, enquanto a coleta
     * está no mural, qualquer cooperativa — é olhando a foto que ela decide
     * se aceita.
     *
     * Quem não pode ver recebe o mesmo "não encontrada" de uma foto que não
     * existe, para não confirmar quais ids existem. */
    public FotoColeta buscarDaColeta(Long coletaId, Long fotoId, UsuarioAutenticado eu) {
        Coleta coleta = coletaRepository.findById(coletaId).orElse(null);

        boolean estaNoMural = coleta != null && coleta.getCooperativa() == null;
        boolean podeVer = coleta != null
                && (coletaService.podeAcompanhar(coletaId, eu.id()) || (estaNoMural && eu.ehCooperativa()));

        if (!podeVer) {
            throw new ResourceNotFoundException("Foto não encontrada.");
        }

        return fotoColetaRepository.findByIdAndColetaId(fotoId, coletaId)
                .orElseThrow(() -> new ResourceNotFoundException("Foto não encontrada."));
    }

    // ----- Foto de perfil -----

    /* Troca a foto de perfil de quem está logado. Devolve o usuário com a nova
     * data, que vira a "versão" da foto na tela. */
    @Transactional
    public Usuario trocarFotoDePerfil(Long usuarioId, MultipartFile arquivo) {
        Imagens.Imagem imagem = Imagens.ler(arquivo);

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Conta não encontrada."));

        FotoPerfil foto = fotoPerfilRepository.findById(usuarioId).orElseGet(FotoPerfil::new);
        foto.setUsuarioId(usuarioId);
        foto.setConteudo(imagem.conteudo());
        foto.setTipo(imagem.tipo());
        fotoPerfilRepository.save(foto);

        usuario.setFotoAtualizadaEm(Instant.now());
        return usuarioRepository.save(usuario);
    }

    public FotoPerfil buscarFotoDePerfil(Long usuarioId) {
        return fotoPerfilRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Sem foto de perfil."));
    }
}
