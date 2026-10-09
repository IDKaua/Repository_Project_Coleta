package com.coleta.backend.service;

import com.coleta.backend.model.Coletor;
import com.coleta.backend.repository.ColetorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

// O coletor ainda não tem regra de negócio própria: esta classe só repassa a
// busca. Existe para o Controller não falar direto com o Repository, como os
// outros. Quando aparecer regra (jornada, veículo, disponibilidade), é aqui.
@Service
public class ColetorService {

    @Autowired
    private ColetorRepository coletorRepository;

    public Optional<Coletor> buscarPorId(Long id) {
        return coletorRepository.findById(id);
    }
}
