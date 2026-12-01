import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requisitar, rotas } from "../../services/api";
import { SIGLAS_DAS_UFS } from "../../constants/estados";

const TAMANHO_MINIMO_DA_SENHA = 6;

const FORMULARIO_VAZIO = {
  nome: "",
  email: "",
  identificador: "",
  telefone: "",
  endereco: "",
  cep: "",
  complemento: "",
  cidade: "",
  estado: "",
  senha: "",
  confirmarSenha: "",
};

const CLASSES_CAMPO =
  "w-full rounded-[5px] border border-[#ccc] bg-white p-2.5 text-[#333] " +
  "caret-[#333] placeholder:text-[#9ca3af] outline-none";

const CLASSES_ROTULO =
  "mb-[5px] block text-left text-sm font-bold text-[#333]";

const CLASSES_GRUPO = "mb-[15px] flex w-full flex-col";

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

const aplicarMascaraTelefone = (valor) =>
  valor
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .slice(0, 15);

const aplicarMascaraCep = (valor) =>
  valor
    .replace(/\D/g, "")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .slice(0, 9);

const Cadastro = () => {
  const navigate = useNavigate();

  const [ehCooperativa, setEhCooperativa] = useState(false);
  const [formData, setFormData] = useState(FORMULARIO_VAZIO);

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

  const alternarTipoDeCadastro = (cooperativa) => {
    setEhCooperativa(cooperativa);
    setFormData((anterior) => ({ ...anterior, identificador: "" }));
  };

  const buscarCep = async (cepDigitado) => {
    const cepLimpo = cepDigitado.replace(/\D/g, "");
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

      alert("Cadastro concluído com sucesso! Bem-vindo(a) ao EcoTech.");
      navigate("/login");
    } catch (falha) {
      console.error("Erro ao cadastrar:", falha);

      alert(
        falha instanceof TypeError
          ? "Não foi possível falar com o servidor. Verifique se ele está ligado."
          : falha.message
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-eco-200 px-5 pb-10 pt-[100px]">
      <div className="w-full max-w-[450px] rounded-[15px] bg-white p-[30px] text-center shadow-[0_4px_15px_rgba(0,0,0,0.1)]">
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
              <select
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                required
                className={CLASSES_CAMPO}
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