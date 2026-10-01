import React, { useState, useEffect, forwardRef } from "react";
import Campo from "../../components/FormCampo/Formulario";
import { requisitar, rotas } from "../../services/api";
import { lerUsuarioLogado } from "../../services/autenticacao";
import {
  BOTAO_CANCELAR,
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

/* Coletores de exemplo, exibidos enquanto a API não responde ou quando a
   cooperativa ainda não cadastrou ninguém.
   ATENÇÃO: são os mesmos nomes e CPFs que o back-end cria automaticamente em
   ColetaController.atribuirColetor — dado de teste que acabou em produção. */
const COLETORES_DE_EXEMPLO = [
  { id: 1, nome: "Carlos Silva", cpf: "123.456.789-00", email: "carlos@email.com", status: "Ativo", placaVeiculo: "ABC-1234", cnh: "123456" },
  { id: 2, nome: "Ana Souza", cpf: "987.654.321-00", email: "ana@email.com", status: "Em Rota", placaVeiculo: "XYZ-5678", cnh: "789012" },
  { id: 3, nome: "João Ferreira", cpf: "456.123.789-00", email: "joao@email.com", status: "Inativo", placaVeiculo: "DEF-9012", cnh: "345678" },
];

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
    const [coletores, setColetores] = useState(COLETORES_DE_EXEMPLO);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [formData, setFormData] = useState({ nome: "", cpf: "", email: "" });

    const usuarioLogado = lerUsuarioLogado();
    const idDaCooperativa = usuarioLogado?.id;

    /**
     * Busca os coletores desta cooperativa.
     * Se a API não devolver nenhum, os exemplos continuam na tela para ela não
     * ficar vazia durante a demonstração.
     */
    useEffect(() => {
      if (!idDaCooperativa || usuarioLogado?.tipoUsuario !== "COOPERATIVA") return;

      const carregarColetores = async () => {
        try {
          const dados = await requisitar(rotas.coletoresDaCooperativa(idDaCooperativa));

          if (Array.isArray(dados) && dados.length > 0) {
            setColetores(
              dados.map((coletor) => ({
                id: coletor.id,
                nome: coletor.nome,
                cpf: coletor.documento || "",
                email: coletor.email || "",
                status: "Ativo",
                placaVeiculo: coletor.placaVeiculo || "ABC-1234",
                cnh: coletor.cnh || "123456",
              }))
            );
          }
        } catch (erro) {
          console.error("Erro ao carregar os coletores:", erro);
        }
      };

      carregarColetores();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idDaCooperativa]);

    /** Cadastra um coletor novo vinculado a esta cooperativa. */
    const handleSalvar = async (evento) => {
      evento.preventDefault();

      if (formData.cpf.replace(/\D/g, "").length !== DIGITOS_DO_CPF) {
        alert("Por favor, insira um CPF válido com 11 dígitos.");
        return;
      }

      /* ATENÇÃO: a senha e os dados do veículo são fixos porque o formulário
         não os pede. Todo coletor nasce com a mesma senha conhecida — item a
         corrigir junto com a autenticação do back-end. */
      const novoColetor = {
        nome: formData.nome,
        documento: formData.cpf.replace(/\D/g, ""),
        email: formData.email,
        senha: "senhaColetor123",
        telefone: "82999999999",
        tipoUsuario: "COLETOR",
        cnh: "123456789",
        placaVeiculo: "ABC-1234",
      };

      try {
        await requisitar(rotas.cadastrarColetor(idDaCooperativa), {
          metodo: "POST",
          corpo: novoColetor,
        });

        // Recarrega a lista para trazer o id gerado pelo banco.
        const dados = await requisitar(rotas.coletoresDaCooperativa(idDaCooperativa));
        if (Array.isArray(dados)) {
          setColetores(
            dados.map((coletor) => ({
              id: coletor.id,
              nome: coletor.nome,
              cpf: coletor.documento || "",
              email: coletor.email || "",
              status: "Ativo",
              placaVeiculo: coletor.placaVeiculo || "ABC-1234",
              cnh: coletor.cnh || "123456",
            }))
          );
        }

        setMostrarFormulario(false);
        setFormData({ nome: "", cpf: "", email: "" });
      } catch (falha) {
        console.error("Erro ao salvar o coletor:", falha);
        alert(falha.message || "Erro ao cadastrar coletor.");
      }
    };

    /** Designa um coletor para a coleta em atribuição. */
    const selecionarColetor = (coletor) => {
      if (!estaAtribuindo) return;

      if (coletor.status !== "Ativo") {
        alert(`Este coletor não está disponível. Status: ${coletor.status}`);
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
            <form onSubmit={handleSalvar}>
              <div className="flex flex-wrap gap-4">
                <Campo
                  label="Nome Completo"
                  name="nome"
                  required
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />

                <Campo
                  label="CPF"
                  name="cpf"
                  required
                  maxLength="14"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(e) =>
                    setFormData({ ...formData, cpf: formatarCPF(e.target.value) })
                  }
                />

                <Campo
                  label="E-mail"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <button type="submit" className={`${BOTAO_NOVO} mt-4 w-full`}>
                Salvar Coletor
              </button>
            </form>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className={TABELA}>
            <thead>
              <tr>
                {["Nome", "CPF", "Email", "Status"].map((coluna) => (
                  <th key={coluna} className={CELULA_CABECALHO}>
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {coletores.map((coletor) => {
                const podeSerEscolhido = estaAtribuindo && coletor.status === "Ativo";

                return (
                  <tr
                    key={coletor.id}
                    onClick={() => selecionarColetor(coletor)}
                    className={`hover:bg-[#f9fafb] ${podeSerEscolhido ? "cursor-pointer" : "cursor-default"}`}
                  >
                    <td className={CELULA}>{coletor.nome}</td>
                    <td className={CELULA}>{formatarCPF(coletor.cpf)}</td>
                    <td className={CELULA}>{coletor.email}</td>
                    <td className={CELULA}>
                      <span
                        className={`${ETIQUETA} ${COR_DO_STATUS[coletor.status] ?? CORES_DA_ETIQUETA.vermelho}`}
                      >
                        {coletor.status}
                      </span>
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
              <td className={CELULA}>{conteiner.local}</td>
              <td className={CELULA}>{conteiner.capacidade}</td>
              <td className={CELULA}>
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
