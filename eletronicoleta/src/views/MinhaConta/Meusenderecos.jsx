import React, { useEffect, useState } from "react";
import FormEndereco from "./FormEndereco";
import { requisitar, rotas } from "../../services/api";
import { BOTAO_ACAO, CARTAO, TITULO_SECAO } from "./estilos";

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
 *
 * Tudo passa pela API: a lista só muda na tela depois que o servidor confirma.
 * Se a gravação falhar, o formulário continua aberto com o que foi digitado.
 */
const MeusEnderecos = () => {
  const [enderecos, setEnderecos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroAoCarregar, setErroAoCarregar] = useState("");
  const [idEmEdicao, setIdEmEdicao] = useState(null);
  const [adicionando, setAdicionando] = useState(false);

  useEffect(() => {
    const buscarEnderecos = async () => {
      try {
        const lista = await requisitar(rotas.enderecos());
        setEnderecos(Array.isArray(lista) ? lista : []);
      } catch (falha) {
        console.error("Erro ao buscar os endereços:", falha);
        setErroAoCarregar(falha.message || "Não foi possível carregar os endereços.");
      } finally {
        setCarregando(false);
      }
    };

    buscarEnderecos();
  }, []);

  /** Remove um endereço, pedindo confirmação antes. */
  const remover = async (id) => {
    if (!window.confirm("Remover este endereço?")) return;

    try {
      await requisitar(rotas.endereco(id), { metodo: "DELETE" });
      setEnderecos((anteriores) => anteriores.filter((e) => e.id !== id));
    } catch (falha) {
      alert(falha.message || "Não foi possível remover o endereço.");
    }
  };

  /** Grava as alterações de um endereço já existente. */
  const salvarEdicao = async (form) => {
    try {
      const salvo = await requisitar(rotas.endereco(form.id), {
        metodo: "PUT",
        corpo: form,
      });

      setEnderecos((anteriores) =>
        anteriores.map((e) => (e.id === salvo.id ? salvo : e))
      );
      setIdEmEdicao(null);
    } catch (falha) {
      alert(falha.message || "Não foi possível salvar o endereço.");
    }
  };

  /** Cadastra um endereço novo. O id vem do servidor. */
  const salvarNovo = async (form) => {
    try {
      const salvo = await requisitar(rotas.enderecos(), {
        metodo: "POST",
        corpo: form,
      });

      setEnderecos((anteriores) => [...anteriores, salvo]);
      setAdicionando(false);
    } catch (falha) {
      alert(falha.message || "Não foi possível salvar o endereço.");
    }
  };

  /** Texto no lugar da lista enquanto carrega, se falhou ou se está vazia. */
  const aviso = carregando
    ? "Carregando endereços..."
    : erroAoCarregar ||
      (enderecos.length === 0 && !adicionando ? "Nenhum endereço salvo ainda." : "");

  return (
    <div className={CARTAO}>
      <h3 className={TITULO_SECAO}>Endereços Salvos</h3>

      {aviso && <p className="py-4 text-center text-[13px] text-[#6b7280]">{aviso}</p>}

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

      {adicionando && (
        <FormEndereco
          dados={ENDERECO_VAZIO}
          titulo="Novo Endereço"
          onSalvar={salvarNovo}
          onCancelar={() => setAdicionando(false)}
        />
      )}

      {/* Só oferece adicionar depois que a lista carregou: antes disso, um
          endereço novo poderia sumir quando a resposta chegasse */}
      {!adicionando && !carregando && !erroAoCarregar && (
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
