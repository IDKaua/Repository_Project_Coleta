import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requisitar, rotas } from "../../services/api";
import { SIGLAS_DAS_UFS } from "../../constants/estados";

/** Quantidade mínima de caracteres aceita na senha. */
const TAMANHO_MINIMO_DA_SENHA = 6;

/** Valores iniciais do formulário — também usados para limpar os campos. */
const FORMULARIO_VAZIO = {
  nome: "",
  email: "",
  identificador: "", // Guarda o CPF ou o CNPJ, conforme o tipo de cadastro
  telefone: "",
  endereco: "",
  cep: "",
  complemento: "",
  cidade: "",
  estado: "",
  senha: "",
  confirmarSenha: "",
};

/* Classes compartilhadas pelos campos, para todos ficarem idênticos. */
const CLASSES_CAMPO =
  "w-full rounded-[5px] border border-[#ccc] p-2.5 outline-none";

const CLASSES_ROTULO =
  "mb-[5px] block text-left text-sm font-bold";

const CLASSES_GRUPO = "mb-[15px] flex w-full flex-col";

/* --------------------------------------------------------------------------
   Máscaras de digitação
   --------------------------------------------------------------------------
   Ficam fora do componente porque não dependem de nada dele: recebem texto e
   devolvem texto. Assim não são recriadas a cada renderização e podem ser
   testadas isoladamente.
   -------------------------------------------------------------------------- */

/**
 * Aplica a máscara de CPF (000.000.000-00) ou de CNPJ (00.000.000/0000-00).
 *
 * @param {string}  valor        Texto digitado pelo usuário.
 * @param {boolean} ehCooperativa Verdadeiro quando o cadastro é de cooperativa
 *                                (usa CNPJ em vez de CPF).
 * @returns {string} Texto já formatado.
 */
const aplicarMascaraDocumento = (valor, ehCooperativa) => {
  const somenteNumeros = valor.replace(/\D/g, "");

  if (!ehCooperativa) {
    return somenteNumeros
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .slice(0, 14);
  }

  return somenteNumeros
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2")
    .slice(0, 18);
};

/** Aplica a máscara de telefone: (00) 00000-0000. */
const aplicarMascaraTelefone = (valor) =>
  valor
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .slice(0, 15);

/** Aplica a máscara de CEP: 00000-000. */
const aplicarMascaraCep = (valor) =>
  valor
    .replace(/\D/g, "")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .slice(0, 9);

/**
 * Tela de cadastro de novos usuários.
 *
 * O mesmo formulário atende dois perfis, alternados pelo botão no topo:
 *  - Usuário (morador), identificado por CPF
 *  - Cooperativa, identificada por CNPJ
 *
 * O coletor não se cadastra por aqui: quem o cadastra é a cooperativa, pelo
 * painel administrativo dela.
 */
const Cadastro = () => {
  const navigate = useNavigate();

  const [ehCooperativa, setEhCooperativa] = useState(false);
  const [formData, setFormData] = useState(FORMULARIO_VAZIO);

  /**
   * Atualiza um campo do formulário, aplicando a máscara quando houver.
   * @param {Event} evento Evento de digitação.
   */
  const handleChange = (evento) => {
    const { name, value } = evento.target;

    let valorFormatado = value;
    if (name === "identificador") {
      valorFormatado = aplicarMascaraDocumento(value, ehCooperativa);
    } else if (name === "telefone") {
      valorFormatado = aplicarMascaraTelefone(value);
    } else if (name === "cep") {
      valorFormatado = aplicarMascaraCep(value);
    }

    setFormData((anterior) => ({ ...anterior, [name]: valorFormatado }));
  };

  /**
   * Troca entre o cadastro de usuário e o de cooperativa.
   * O documento é limpo na troca porque a máscara de CPF não serve para CNPJ.
   *
   * @param {boolean} cooperativa Verdadeiro para o cadastro de cooperativa.
   */
  const alternarTipoDeCadastro = (cooperativa) => {
    setEhCooperativa(cooperativa);
    setFormData((anterior) => ({ ...anterior, identificador: "" }));
  };

  /**
   * Preenche endereço, cidade e estado automaticamente a partir do CEP,
   * consultando a API pública ViaCEP. Disparada quando o usuário sai do campo.
   *
   * @param {string} cepDigitado CEP informado, com ou sem máscara.
   */
  const buscarCep = async (cepDigitado) => {
    const cepLimpo = cepDigitado.replace(/\D/g, "");

    // CEP brasileiro tem 8 dígitos; abaixo disso nem vale consultar.
    if (cepLimpo.length !== 8) return;

    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await resposta.json();

      if (dados.erro) {
        alert("CEP inválido ou não encontrado!");
        return;
      }

      setFormData((anterior) => ({
        ...anterior,
        endereco: dados.logradouro || "",
        cidade: dados.localidade || "",
        estado: dados.uf || "",
      }));
    } catch (erro) {
      console.error("Erro ao buscar o CEP:", erro);
      alert("Erro ao validar o CEP. Verifique sua conexão.");
    }
  };

  /**
   * Valida os dados e envia o cadastro para a API.
   * Dando certo, leva o usuário para a tela de login.
   *
   * @param {Event} evento Envio do formulário.
   */
  const handleRegister = async (evento) => {
    evento.preventDefault();

    if (formData.senha !== formData.confirmarSenha) {
      alert("As senhas não coincidem!");
      return;
    }

    if (formData.senha.length < TAMANHO_MINIMO_DA_SENHA) {
      alert(`A senha deve ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres.`);
      return;
    }

    /* O back-end espera o documento no campo "documento" e diferencia os
       perfis pelo campo "tipoUsuario" — é ele que decide em qual tabela o
       registro será gravado. */
    const dadosParaApi = {
      nome: formData.nome,
      email: formData.email,
      documento: formData.identificador,
      telefone: formData.telefone,
      endereco: formData.endereco,
      cep: formData.cep,
      complemento: formData.complemento,
      cidade: formData.cidade,
      estado: formData.estado,
      senha: formData.senha,
      tipoUsuario: ehCooperativa ? "COOPERATIVA" : "MORADOR",
    };

    try {
      await requisitar(rotas.cadastrarUsuario(), {
        metodo: "POST",
        corpo: dadosParaApi,
      });

<<<<<<< HEAD
      // 3. O React lê o que o Java respondeu
      if (resposta.ok) {
        alert("Cadastro concluído com sucesso! Bem-vindo(a) ao EcoTech.");
        navigate('/login');
      } else if (resposta.status === 409) {
        const mensagemErro = await resposta.text();
        alert(mensagemErro || "Ops! Este documento ou e-mail já está cadastrado no sistema.");
      } else {
        alert("Erro ao realizar o cadastro. Tente novamente.");
      }
    } catch (erro) {
      console.error("Erro de conexão:", erro);
      alert("Não foi possível conectar ao servidor. Verifique se o backend está ligado.");
=======
      alert("Cadastro concluído com sucesso! Bem-vindo(a) ao EcoTech.");
      navigate("/login");
    } catch (falha) {
      /* O back-end confere os dados e devolve o motivo em texto — "E-mail
         inválido.", "Este CPF/CNPJ já está cadastrado." —, então a mensagem
         dele é mostrada como veio. Antes o CPF repetido virava um erro 500
         genérico, e esta tela adivinhava o motivo pelo número.

         TypeError é o fetch sem resposta nenhuma: o servidor está desligado. */
      console.error("Erro ao cadastrar:", falha);

      alert(
        falha instanceof TypeError
          ? "Não foi possível falar com o servidor. Verifique se ele está ligado."
          : falha.message
      );
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-5 pb-10 pt-[100px]
                 bg-gradient-to-br from-menta-100 via-menta-200 to-menta-300"
    >
      <div className="w-full max-w-[450px] rounded-[15px] bg-white p-[30px] text-center shadow-[0_4px_15px_rgba(0,0,0,0.1)]">
        {/* Alternador entre cadastro de usuário e de cooperativa */}
        <div className="mb-5 flex justify-center gap-2.5 rounded-lg bg-[#f1f1f1] p-[5px]">
          <button
            type="button"
            onClick={() => alternarTipoDeCadastro(false)}
            className={`flex-1 cursor-pointer rounded-md border-0 p-2 font-bold transition-all duration-300 ${
              !ehCooperativa
                ? "bg-eco-800 text-white"
                : "bg-transparent text-[#666]"
            }`}
          >
            Usuário
          </button>
          <button
            type="button"
            onClick={() => alternarTipoDeCadastro(true)}
            className={`flex-1 cursor-pointer rounded-md border-0 p-2 font-bold transition-all duration-300 ${
              ehCooperativa
                ? "bg-eco-800 text-white"
                : "bg-transparent text-[#666]"
            }`}
          >
            Cooperativa
          </button>
        </div>

        <h2 className="mb-[5px] text-eco-800">
          {ehCooperativa ? "Cadastro de Cooperativa" : "Criar Conta de Usuário"}
        </h2>
        <p className="mb-[25px] text-sm text-[#666]">
          {ehCooperativa
            ? "Gerencie coletas e sua equipe"
            : "Junte-se à nossa rede de descarte inteligente"}
        </p>

        <form onSubmit={handleRegister}>
          {/* --- Identificação --- */}
          <div className={CLASSES_GRUPO}>
            <label className={CLASSES_ROTULO}>
              {ehCooperativa ? "Nome da Cooperativa" : "Nome Completo"}
            </label>
            <input
              type="text"
              name="nome"
              placeholder={ehCooperativa ? "Ex: Eco Recicla" : "Ex: Flavio Miguel"}
              value={formData.nome}
              onChange={handleChange}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          <div className={CLASSES_GRUPO}>
            <label className={CLASSES_ROTULO}>
              {ehCooperativa ? "CNPJ" : "CPF"}
            </label>
            <input
              type="text"
              name="identificador"
              placeholder={ehCooperativa ? "00.000.000/0000-00" : "000.000.000-00"}
              value={formData.identificador}
              onChange={handleChange}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          {/* --- Contato --- */}
          <div className={CLASSES_GRUPO}>
            <label className={CLASSES_ROTULO}>E-mail</label>
            <input
              type="email"
              name="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={handleChange}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          <div className={CLASSES_GRUPO}>
            <label className={CLASSES_ROTULO}>Telefone / WhatsApp</label>
            <input
              type="text"
              name="telefone"
              placeholder="(00) 00000-0000"
              value={formData.telefone}
              onChange={handleChange}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          {/* --- Endereço: o CEP preenche os demais campos automaticamente --- */}
          <div className="flex w-full gap-[15px]">
            <div className={`${CLASSES_GRUPO} flex-[2]`}>
              <label className={CLASSES_ROTULO}>CEP</label>
              <input
                type="text"
                name="cep"
                placeholder="00000-000"
                value={formData.cep}
                onChange={handleChange}
                onBlur={(e) => buscarCep(e.target.value)}
                required
                className={CLASSES_CAMPO}
              />
            </div>

            <div className={`${CLASSES_GRUPO} flex-[3]`}>
              <label className={CLASSES_ROTULO}>Endereço</label>
              <input
                type="text"
                name="endereco"
                placeholder="Rua, número, bairro"
                value={formData.endereco}
                onChange={handleChange}
                required
                className={CLASSES_CAMPO}
              />
            </div>
          </div>

          <div className={CLASSES_GRUPO}>
            <label className={CLASSES_ROTULO}>Complemento (Opcional)</label>
            <input
              type="text"
              name="complemento"
              placeholder="Apto, bloco, casa 2..."
              value={formData.complemento}
              onChange={handleChange}
              className={CLASSES_CAMPO}
            />
          </div>

          <div className="flex w-full gap-[15px]">
            <div className={`${CLASSES_GRUPO} flex-[3]`}>
              <label className={CLASSES_ROTULO}>Cidade</label>
              <input
                type="text"
                name="cidade"
                placeholder="Cidade"
                value={formData.cidade}
                onChange={handleChange}
                required
                className={CLASSES_CAMPO}
              />
            </div>

            <div className={`${CLASSES_GRUPO} flex-1`}>
              <label className={CLASSES_ROTULO}>Estado</label>
              {/* Este seletor era estilizado por tabela, pela regra `input, select`
                  que vazava do FormColeta.css. Com aquela regra corrigida, o
                  estilo passa a ser declarado aqui — mesmos valores de antes. */}
              <select
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                required
                /* Mesma altura dos campos de texto (p-2.5 e borda de 5px de
                   raio): com p-3 a caixa da UF ficava mais alta que a Cidade */
                className={`${CLASSES_CAMPO} bg-white text-[#333]`}
              >
                <option value="">UF</option>
                {SIGLAS_DAS_UFS.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* --- Senha --- */}
          <div className={CLASSES_GRUPO}>
            <label className={CLASSES_ROTULO}>Senha</label>
            <input
              type="password"
              name="senha"
              placeholder={`Mínimo ${TAMANHO_MINIMO_DA_SENHA} caracteres`}
              minLength={TAMANHO_MINIMO_DA_SENHA}
              value={formData.senha}
              onChange={handleChange}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          <div className={CLASSES_GRUPO}>
            <label className={CLASSES_ROTULO}>Confirmar Senha</label>
            <input
              type="password"
              name="confirmarSenha"
              placeholder="Repita sua senha"
              value={formData.confirmarSenha}
              onChange={handleChange}
              required
              className={CLASSES_CAMPO}
            />
          </div>

          <button
            type="submit"
            className="mt-2.5 w-full cursor-pointer rounded-[5px] border-0 bg-eco-800
                       p-3 font-bold text-white"
          >
            Finalizar Cadastro
          </button>
        </form>

        <button
          type="button"
          onClick={() => navigate("/login")}
          className="mt-[15px] cursor-pointer border-0 bg-transparent text-sm text-[#2a5298]"
        >
          Já tenho conta? Ir para Login
        </button>
      </div>
    </div>
  );
};

export default Cadastro;
