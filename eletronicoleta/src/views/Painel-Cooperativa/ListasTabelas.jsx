import React, { useState } from "react";
import Swal from "sweetalert2";
import Campo from "../../components/FormCampo/Formulario";
import { requisitar, rotas } from "../../services/api";
import {
  BOTAO_EXCLUIR,
  BOTAO_NOVO,
  CABECALHO_CARTAO,
  CARTAO_PAINEL,
  CELULA,
  CELULA_CABECALHO,
  CELULA_VAZIA,
  CORES_DA_ETIQUETA,
  ETIQUETA,
  TABELA,
  TITULO_CARTAO,
} from "./estilos";

const COR_DO_STATUS = {
  Disponível: CORES_DA_ETIQUETA.verde,
  "Em Rota": CORES_DA_ETIQUETA.ambar,
};

const DIGITOS_DO_CPF = 11;

const formatarCPF = (valor) =>
  valor
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

const COLUNAS = ["Nome", "CPF", "E-mail", "Veículo", "Status", ""];

export const ListaColetores = ({
  coletores,
  carregando,
  onAtualizarColetores,
}) => {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formData, setFormData] = useState({ cpf: "", placaVeiculo: "" });
  const [candidato, setCandidato] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [salvando, setSalvando] = useState(false);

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
      await onAtualizarColetores();

      Swal.fire({
        icon: "success",
        title: "Coletor removido",
        text: `${coletor.nome} não faz mais parte da sua equipe.`,
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (falha) {
      Swal.fire({
        icon: "error",
        title: "Não foi possível remover",
        text: falha.message || "Tente novamente em instantes.",
        confirmButtonText: "Entendi",
      });
    }
  };

  const handleBuscar = async () => {
    if (formData.cpf.replace(/\D/g, "").length !== DIGITOS_DO_CPF) {
      Swal.fire({
        icon: "warning",
        title: "Digite um CPF completo, com 11 dígitos.",
        confirmButtonText: "Entendi",
      });
      return;
    }

    setBuscando(true);
    setCandidato(null);

    try {
      const achado = await requisitar(rotas.buscarCandidato(formData.cpf));
      setCandidato(achado);
    } catch (falha) {
      Swal.fire({
        icon: "error",
        title: falha.message || "Não foi possível buscar esse CPF.",
        confirmButtonText: "Entendi",
      });
    } finally {
      setBuscando(false);
    }
  };

  const handleSalvar = async (evento) => {
    evento.preventDefault();

    if (formData.cpf.replace(/\D/g, "").length !== DIGITOS_DO_CPF) {
      Swal.fire({
        icon: "warning",
        title: "Por favor, insira um CPF válido com 11 dígitos.",
        confirmButtonText: "Entendi",
      });
      return;
    }

    if (!formData.placaVeiculo.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Informe a placa do veículo que este coletor vai usar.",
        confirmButtonText: "Entendi",
      });
      return;
    }

    setSalvando(true);
    try {
      await requisitar(rotas.cadastrarColetor(), {
        metodo: "POST",
        corpo: {
          documento: formData.cpf,
          placaVeiculo: formData.placaVeiculo.trim().toUpperCase(),
        },
      });

      await onAtualizarColetores();

      setMostrarFormulario(false);
      setCandidato(null);
      setFormData({ cpf: "", placaVeiculo: "" });
    } catch (falha) {
      console.error("Erro ao salvar o coletor:", falha);
      Swal.fire({
        icon: "error",
        title: falha.message || "Erro ao cadastrar coletor.",
        confirmButtonText: "Entendi",
      });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <section className={CARTAO_PAINEL}>
      <div className={CABECALHO_CARTAO}>
        <i className="fas fa-users text-base text-eco-600" aria-hidden="true"></i>
        <h3 className={TITULO_CARTAO}>Lista de coletores da cooperativa</h3>

        <button
          type="button"
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
          className={BOTAO_NOVO}
        >
          <i
            className={`fas ${mostrarFormulario ? "fa-times" : "fa-plus"}`}
            aria-hidden="true"
          ></i>
          {mostrarFormulario ? "Fechar" : "Novo Coletor"}
        </button>
      </div>

      {mostrarFormulario && (
        <div className="mb-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-5 text-left">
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
                className={`${BOTAO_NOVO} mb-3`}
              >
                <i
                  className={`fas ${buscando ? "fa-spinner fa-spin" : "fa-search"}`}
                  aria-hidden="true"
                ></i>
                {buscando ? "Buscando..." : "Buscar"}
              </button>
            </div>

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

                <button
                  type="submit"
                  disabled={salvando}
                  className={`${BOTAO_NOVO} mt-4 w-full disabled:opacity-60`}
                >
                  <i className="fas fa-check" aria-hidden="true"></i>
                  {salvando ? "Salvando..." : "Confirmar e adicionar à equipe"}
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
              {COLUNAS.map((coluna) => (
                <th key={coluna || "acoes"} className={CELULA_CABECALHO}>
                  {coluna}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {carregando ? (
              <tr>
                <td className={CELULA_VAZIA} colSpan={COLUNAS.length}>
                  Carregando coletores...
                </td>
              </tr>
            ) : coletores.length === 0 ? (
              <tr>
                <td className={CELULA_VAZIA} colSpan={COLUNAS.length}>
                  Nenhum coletor cadastrado. Use &quot;Novo Coletor&quot; para cadastrar o primeiro.
                </td>
              </tr>
            ) : (
              coletores.map((coletor) => (
                <tr key={coletor.id} className="hover:bg-[#f9fafb]">
                  <td className={CELULA} data-rotulo="Nome">
                    {coletor.nome}
                  </td>
                  <td className={CELULA} data-rotulo="CPF">
                    {formatarCPF(coletor.cpf)}
                  </td>
                  <td className={`${CELULA} break-all`} data-rotulo="E-mail">
                    {coletor.email}
                  </td>
                  <td className={CELULA} data-rotulo="Veículo">
                    {coletor.placaVeiculo || "—"}
                  </td>
                  <td className={CELULA} data-rotulo="Status">
                    <span
                      className={`${ETIQUETA} ${
                        COR_DO_STATUS[coletor.status] ?? CORES_DA_ETIQUETA.verde
                      }`}
                    >
                      {coletor.qtdEmRota > 0
                        ? `Em Rota (${coletor.qtdEmRota})`
                        : coletor.status}
                    </span>
                  </td>
                  <td className={CELULA}>
                    <button
                      type="button"
                      title="Remover da equipe"
                      onClick={() => handleRemover(coletor)}
                      className={BOTAO_EXCLUIR}
                    >
                      <i className="fas fa-trash" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};