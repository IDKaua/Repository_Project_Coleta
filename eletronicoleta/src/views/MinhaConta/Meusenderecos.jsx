import React, { useState } from "react";
import FormEndereco from "./FormEndereco";
import { BOTAO_ACAO, CARTAO, TITULO_SECAO } from "./estilos";

/* Endereço de exemplo exibido enquanto a tela não é ligada à API.
   ATENÇÃO: é dado fixo de demonstração — o back-end ainda não tem rotas de
   endereço, então nada aqui é salvo de verdade. */
const ENDERECOS_DE_EXEMPLO = [
  {
    id: 1,
    tipo: "Endereço Principal",
    nome: "João Silva",
    rua: "Rua Exemplo",
    numero: "123",
    bairro: "Bairro",
    cidade: "Cidade",
    uf: "SP",
    telefone: "",
  },
];

/** Formulário em branco, usado ao cadastrar um endereço novo. */
const ENDERECO_VAZIO = {
  id: null,
  tipo: "Novo Endereço",
  nome: "",
  rua: "",
  numero: "",
  bairro: "",
  cidade: "",
  uf: "",
  telefone: "",
};

/** Botão redondo de ação da lista (editar e remover). */
const CLASSES_BOTAO_ICONE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg " +
  "border border-[#e5e7eb] bg-[#f9fafb] text-xs text-[#4b5563] transition-all duration-200";

/**
 * Painel "Meus Endereços": lista os endereços salvos e permite cadastrar,
 * editar e remover. Enquanto um endereço está em edição, o item da lista dá
 * lugar ao formulário, no mesmo espaço.
 */
const MeusEnderecos = () => {
  const [enderecos, setEnderecos] = useState(ENDERECOS_DE_EXEMPLO);
  const [idEmEdicao, setIdEmEdicao] = useState(null);
  const [adicionando, setAdicionando] = useState(false);

  /** Remove um endereço, pedindo confirmação antes. */
  const remover = (id) => {
    if (window.confirm("Remover este endereço?")) {
      setEnderecos((anteriores) => anteriores.filter((e) => e.id !== id));
    }
  };

  /** Grava as alterações de um endereço já existente. */
  const salvarEdicao = (form) => {
    setEnderecos((anteriores) =>
      anteriores.map((e) => (e.id === form.id ? form : e))
    );
    setIdEmEdicao(null);
  };

  /** Acrescenta um endereço novo à lista. */
  const salvarNovo = (form) => {
    setEnderecos((anteriores) => [...anteriores, { ...form, id: Date.now() }]);
    setAdicionando(false);
  };

  return (
    <div className={CARTAO}>
      <h3 className={TITULO_SECAO}>Endereços Salvos</h3>

      <div className="flex flex-col">
        {enderecos.map((endereco) =>
          idEmEdicao === endereco.id ? (
            <FormEndereco
              key={endereco.id}
              dados={endereco}
              titulo={`Editar: ${endereco.tipo}`}
              onSalvar={salvarEdicao}
              onCancelar={() => setIdEmEdicao(null)}
            />
          ) : (
            <div
              key={endereco.id}
              className="flex items-start justify-between border-b border-[#f3f4f6] py-4 last:border-b-0"
            >
              <div>
                <h4 className="m-0 mb-1.5 text-left text-[15px] font-bold text-carvao-900">
                  {endereco.tipo}
                </h4>

                {/* Nome e telefone são opcionais — só aparecem se preenchidos */}
                {endereco.nome && (
                  <p className="my-[3px] flex items-center gap-2 text-[13px] text-[#4b5563]">
                    <i className="fas fa-user w-3.5 text-[#9ca3af]"></i> {endereco.nome}
                  </p>
                )}

                <p className="my-[3px] flex items-center gap-2 text-[13px] text-[#4b5563]">
                  <i className="fas fa-map-marker-alt w-3.5 text-[#9ca3af]"></i>
                  {endereco.rua}, {endereco.numero} — {endereco.bairro},{" "}
                  {endereco.cidade} - {endereco.uf}
                </p>

                {endereco.telefone && (
                  <p className="my-[3px] flex items-center gap-2 text-[13px] text-[#4b5563]">
                    <i className="fas fa-phone w-3.5 text-[#9ca3af]"></i>{" "}
                    {endereco.telefone}
                  </p>
                )}
              </div>

              <div className="ml-4 flex shrink-0 gap-2">
                <button
                  type="button"
                  title="Editar"
                  onClick={() => setIdEmEdicao(endereco.id)}
                  className={`${CLASSES_BOTAO_ICONE} hover:border-eco-600 hover:bg-eco-50 hover:text-eco-600`}
                >
                  <i className="fas fa-pen"></i>
                </button>

                <button
                  type="button"
                  title="Remover"
                  onClick={() => remover(endereco.id)}
                  className={`${CLASSES_BOTAO_ICONE} hover:border-[#fca5a5] hover:bg-[#fee2e2] hover:text-[#991b1b]`}
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {adicionando ? (
        <FormEndereco
          dados={ENDERECO_VAZIO}
          titulo="Novo Endereço"
          onSalvar={salvarNovo}
          onCancelar={() => setAdicionando(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdicionando(true)}
          className={`${BOTAO_ACAO} mt-4`}
        >
          <i className="fas fa-plus"></i> Adicionar Endereço
        </button>
      )}
    </div>
  );
};

export default MeusEnderecos;
