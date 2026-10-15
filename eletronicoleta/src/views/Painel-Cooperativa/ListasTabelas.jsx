import React, { useCallback, useEffect, useState, forwardRef } from "react";
import Campo from "../../components/FormCampo/Formulario";
import Swal from "sweetalert2";
import { requisitar, rotas } from "../../services/api";
import { lerUsuarioLogado } from "../../services/autenticacao";
import {
  BOTAO_CANCELAR,
  BOTAO_EXCLUIR,
  BOTAO_NOVO,
  CABECALHO_CARTAO,
  CARTAO_PAINEL,
  CELULA,
  CELULA_CABECALHO,
  COR_DO_NIVEL,
  CORES_DA_ETIQUETA,
  ETIQUETA,
  TABELA,
  TITULO_CARTAO,
} from "./estilos";

/* Contêineres exibidos na terceira lista.
   ATENÇÃO: dado fixo — o back-end não tem entidade de contêiner ainda. */
const CONTEINERES_DE_EXEMPLO = [
  { id: 1, local: "Rua das Flores, 120 — Maceió", capacidade: "500 kg", nivel: "Médio" },
  { id: 2, local: "Av. Fernandes Lima, 340 — Maceió", capacidade: "1000 kg", nivel: "Cheio" },
];

/** Situação do coletor → cor da etiqueta. */
const COR_DO_STATUS = {
  Ativo: CORES_DA_ETIQUETA.verde,
  "Em Rota": CORES_DA_ETIQUETA.ambar,
};

/** Quantidade de dígitos de um CPF, usada na validação. */
const DIGITOS_DO_CPF = 11;

/** Aplica a máscara de CPF: 000.000.000-00. */
const formatarCPF = (valor) =>
  valor
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

/**
 * Lista de coletores da cooperativa.
 *
 * Tem dois modos. No normal, permite cadastrar um coletor novo. No modo de
 * atribuição — ativado quando a cooperativa escolhe uma coleta da fila — as
 * linhas viram botões: clicar num coletor ativo o designa para aquela coleta.
 *
 * @param {Function} onSelect       Recebe o coletor escolhido na atribuição.
 * @param {boolean}  estaAtribuindo Indica que a tela está em modo de atribuição.
 * @param {Function} onCancelar     Sai do modo de atribuição.
 */
export const ListaColetores = forwardRef(
  ({ onSelect, estaAtribuindo, onCancelar }, ref) => {
    const [coletores, setColetores] = useState([]);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [formData, setFormData] = useState({ cpf: "", placaVeiculo: "" });

    /* Quem o CPF digitado encontrou. Fica null até a cooperativa buscar, e é
       o que ela confere antes de confirmar. */
    const [candidato, setCandidato] = useState(null);
    const [buscando, setBuscando] = useState(false);

    const usuarioLogado = lerUsuarioLogado();
    const idDaCooperativa = usuarioLogado?.id;

    /**
     * Busca os coletores desta cooperativa.
     * A lista reflete exatamente o que o banco tem: se vier vazia, a tela diz
     * que não há coletor cadastrado.
     */
    const carregarColetores = useCallback(async () => {
      try {
        const dados = await requisitar(rotas.coletoresDaCooperativa());

        if (Array.isArray(dados)) {
          setColetores(
            dados.map((coletor) => ({
              id: coletor.id,
              nome: coletor.nome,
              cpf: coletor.documento || "",
              email: coletor.email || "",
              status: "Ativo",
              placaVeiculo: coletor.placaVeiculo || "",
            }))
          );
        }
      } catch (erro) {
        console.error("Erro ao carregar os coletores:", erro);
      }
    }, []);

    useEffect(() => {
      if (!idDaCooperativa || usuarioLogado?.tipoUsuario !== "COOPERATIVA") return;

      carregarColetores();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idDaCooperativa]);

    /** Tira o coletor da equipe, depois de confirmar. */
    const handleRemover = async (coletor) => {
      const resposta = await Swal.fire({
        icon: "warning",
        title: `Remover ${coletor.nome} da equipe?`,
        text:
          "A conta da pessoa e o histórico de coletas dela continuam existindo. " +
          "Ela só deixa de fazer parte da sua cooperativa.",
        showCancelButton: true,
        confirmButtonText: "Sim, remover",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#dc2626",
        cancelButtonColor: "#6b7280",
        reverseButtons: true,
      });

      if (!resposta.isConfirmed) return;

      try {
        await requisitar(rotas.removerColetor(coletor.id), { metodo: "DELETE" });
        await carregarColetores();

        Swal.fire({
          icon: "success",
          title: "Coletor removido",
          text: `${coletor.nome} não faz mais parte da sua equipe.`,
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
        });
      } catch (falha) {
        // A mensagem vem do back-end, por exemplo quando há coleta em andamento
        Swal.fire({
          icon: "error",
          title: "Não foi possível remover",
          text: falha.message || "Tente novamente em instantes.",
          confirmButtonText: "Entendi",
        });
      }
    };

    /** Passo 1: procura a pessoa pelo CPF para a cooperativa conferir. */
    const handleBuscar = async () => {
      if (formData.cpf.replace(/\D/g, "").length !== DIGITOS_DO_CPF) {
        Swal.fire({ icon: "warning", title: "Digite um CPF completo, com 11 dígitos.", confirmButtonText: "Entendi" });
        return;
      }

      setBuscando(true);
      setCandidato(null);

      try {
        const achado = await requisitar(rotas.buscarCandidato(formData.cpf));
        setCandidato(achado);
      } catch (falha) {
        // A mensagem vem do back-end: "Esse CPF não tem cadastro...", por exemplo
        Swal.fire({ icon: "error", title: falha.message || "Não foi possível buscar esse CPF.", confirmButtonText: "Entendi" });
      } finally {
        setBuscando(false);
      }
    };

    /** Cadastra um coletor novo vinculado a esta cooperativa. */
    const handleSalvar = async (evento) => {
      evento.preventDefault();

      if (formData.cpf.replace(/\D/g, "").length !== DIGITOS_DO_CPF) {
        Swal.fire({ icon: "warning", title: "Por favor, insira um CPF válido com 11 dígitos.", confirmButtonText: "Entendi" });
        return;
      }

      if (!formData.placaVeiculo.trim()) {
        Swal.fire({ icon: "warning", title: "Informe a placa do veículo que este coletor vai usar.", confirmButtonText: "Entendi" });
        return;
      }

      try {
        /* A pessoa já existe no sistema: a cooperativa só a vincula à equipe.
           Antes esta tela criava um usuário do zero, com a mesma senha para
           todos escrita no código. Agora cada um escolhe a própria senha ao se
           cadastrar, e a cooperativa nunca vê senha de ninguém. */
        await requisitar(rotas.cadastrarColetor(), {
          metodo: "POST",
          corpo: {
            documento: formData.cpf,
            placaVeiculo: formData.placaVeiculo.trim().toUpperCase(),
          },
        });

        await carregarColetores();

        setMostrarFormulario(false);
        setCandidato(null);
        setFormData({ cpf: "", placaVeiculo: "" });
      } catch (falha) {
        console.error("Erro ao salvar o coletor:", falha);
        Swal.fire({ icon: "error", title: falha.message || "Erro ao cadastrar coletor.", confirmButtonText: "Entendi" });
      }
    };

    /** Designa um coletor para a coleta em atribuição. */
    const selecionarColetor = (coletor) => {
      if (!estaAtribuindo) return;

      if (coletor.status !== "Ativo") {
        Swal.fire({ icon: "warning", title: "Coletor indisponível", text: `Status atual: ${coletor.status}`, confirmButtonText: "Entendi" });
        return;
      }

      // Marca como "Em Rota" na hora, para a lista refletir a ação de imediato.
      setColetores((anteriores) =>
        anteriores.map((c) =>
          c.id === coletor.id ? { ...c, status: "Em Rota" } : c
        )
      );

      onSelect(coletor);
    };

    return (
      <section className={CARTAO_PAINEL} ref={ref}>
        <div className={CABECALHO_CARTAO}>
          <i className="fas fa-users text-base text-eco-600"></i>

          <h3 className={TITULO_CARTAO}>
            {estaAtribuindo
              ? "Selecione um coletor ativo"
              : "Lista de coletores da cooperativa"}
          </h3>

          {!estaAtribuindo && (
            <button
              type="button"
              onClick={() => setMostrarFormulario(!mostrarFormulario)}
              className={BOTAO_NOVO}
            >
              <i className="fas fa-plus"></i>{" "}
              {mostrarFormulario ? "Fechar" : "Novo Coletor"}
            </button>
          )}

          {estaAtribuindo && onCancelar && (
            <button type="button" onClick={onCancelar} className={BOTAO_CANCELAR}>
              <i className="fas fa-times"></i> Cancelar
            </button>
          )}
        </div>

        {/* ---------- Cadastro de coletor ---------- */}
        {mostrarFormulario && !estaAtribuindo && (
          <div className="mb-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-5">
            <p className="m-0 mb-4 text-sm text-[#555]">
              O coletor precisa ter conta no EcoTech. Peça para ele se cadastrar
              como usuário e informe aqui o CPF que ele usou.
            </p>

            <form onSubmit={handleSalvar}>
              <div className="flex flex-wrap items-end gap-4">
                <Campo
                  label="CPF do coletor"
                  name="cpf"
                  required
                  maxLength="14"
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(e) => {
                    setCandidato(null);
                    setFormData({ ...formData, cpf: formatarCPF(e.target.value) });
                  }}
                />

                <button
                  type="button"
                  onClick={handleBuscar}
                  disabled={buscando}
                  className={`${BOTAO_NOVO} mb-0.5`}
                >
                  {buscando ? "Buscando..." : "Buscar"}
                </button>
              </div>

              {/* Só aparece depois de achar: é aqui que a cooperativa confere
                  se pegou a pessoa certa antes de confirmar. */}
              {candidato && (
                <div className="mt-4 rounded-lg border border-eco-600 bg-white p-4">
                  <p className="m-0 text-sm text-[#555]">Encontrado:</p>
                  <p className="m-0 text-base font-bold text-[#222]">{candidato.nome}</p>
                  <p className="m-0 mb-4 text-sm text-[#666]">{candidato.email}</p>

                  <Campo
                    label="Placa do veículo"
                    name="placaVeiculo"
                    required
                    maxLength="8"
                    placeholder="ABC-1234"
                    value={formData.placaVeiculo}
                    onChange={(e) =>
                      setFormData({ ...formData, placaVeiculo: e.target.value })
                    }
                  />

                  <p className="m-0 mt-2 text-xs text-[#888]">
                    O morador vê esta placa na tela de rastreio para conferir o
                    veículo que chegou.
                  </p>

                  <button type="submit" className={`${BOTAO_NOVO} mt-4 w-full`}>
                    Confirmar e adicionar à equipe
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className={TABELA}>
            <thead>
              <tr>
                {["Nome", "CPF", "Email", "Status", ""].map((coluna) => (
                  <th key={coluna || "acoes"} className={CELULA_CABECALHO}>
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {/* Sem coletor cadastrado, a tabela ficaria so com o cabecalho. */}
              {coletores.length === 0 && (
                <tr>
                  <td className={CELULA} colSpan={4}>
                    Nenhum coletor cadastrado. Use 'Novo Coletor' para cadastrar o primeiro.
                  </td>
                </tr>
              )}

              {coletores.map((coletor) => {
                const podeSerEscolhido = estaAtribuindo && coletor.status === "Ativo";

                return (
                  <tr
                    key={coletor.id}
                    onClick={() => selecionarColetor(coletor)}
                    className={`hover:bg-[#f9fafb] ${podeSerEscolhido ? "cursor-pointer" : "cursor-default"}`}
                  >
                    {/* data-rotulo: o nome da coluna no cartão do celular */}
                    <td className={CELULA} data-rotulo="Nome">{coletor.nome}</td>
                    <td className={CELULA} data-rotulo="CPF">{formatarCPF(coletor.cpf)}</td>
                    <td className={`${CELULA} break-all`} data-rotulo="Email">{coletor.email}</td>
                    <td className={CELULA} data-rotulo="Status">
                      <span
                        className={`${ETIQUETA} ${COR_DO_STATUS[coletor.status] ?? CORES_DA_ETIQUETA.vermelho}`}
                      >
                        {coletor.status}
                      </span>
                    </td>

                    <td className={CELULA}>
                      {/* stopPropagation porque a linha inteira é clicável no
                          modo de atribuição — sem isso, remover selecionaria. */}
                      <button
                        type="button"
                        title="Remover da equipe"
                        onClick={(evento) => {
                          evento.stopPropagation();
                          handleRemover(coletor);
                        }}
                        className={BOTAO_EXCLUIR}
                      >
                        <i className="fas fa-trash" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    );
  }
);

ListaColetores.displayName = "ListaColetores";

/**
 * Lista dos contêineres de coleta espalhados pela cidade, com o nível de
 * enchimento de cada um.
 */
export const ListaConteineres = () => (
  <section className={CARTAO_PAINEL}>
    <div className={CABECALHO_CARTAO}>
      <i className="fas fa-box text-base text-eco-600"></i>
      <h3 className={TITULO_CARTAO}>Lista de contêineres cadastrados</h3>

      <button type="button" className={BOTAO_NOVO}>
        <i className="fas fa-plus"></i> Novo Contêiner
      </button>
    </div>

    <div className="overflow-x-auto">
      <table className={TABELA}>
        <thead>
          <tr>
            {["Localização", "Capacidade", "Nível"].map((coluna) => (
              <th key={coluna} className={CELULA_CABECALHO}>
                {coluna}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {CONTEINERES_DE_EXEMPLO.map((conteiner) => (
            <tr key={conteiner.id} className="hover:bg-[#f9fafb]">
              {/* data-rotulo: o nome da coluna no cartão do celular */}
              <td className={CELULA} data-rotulo="Localização">{conteiner.local}</td>
              <td className={CELULA} data-rotulo="Capacidade">{conteiner.capacidade}</td>
              <td className={CELULA} data-rotulo="Nível">
                <span
                  className={`${ETIQUETA} ${COR_DO_NIVEL[conteiner.nivel.toLowerCase()] ?? CORES_DA_ETIQUETA.verde}`}
                >
                  {conteiner.nivel}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);
