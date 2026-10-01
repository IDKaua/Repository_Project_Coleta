import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { requisitar, rotas } from "../../services/api";
import { rotaDoPainel, salvarUsuarioLogado } from "../../services/autenticacao";

/** Quantidade mínima de caracteres aceita na senha. */
const TAMANHO_MINIMO_DA_SENHA = 6;

/* Classes compartilhadas pelos campos do formulário. Ficam aqui fora para o
   JSX continuar legível e para que todos os campos fiquem idênticos. */
const CLASSES_CAMPO =
  "w-full rounded-lg border border-[#e0e0e0] bg-[#fcfcfc] p-[14px] text-[15px] " +
  "transition-all duration-300 outline-none focus:border-eco-800";

const CLASSES_ROTULO = "mb-2 block font-semibold text-[#333]";

/**
 * Tela de login do sistema.
 *
 * Atende dois fluxos diferentes, decididos pelo estado da navegação:
 *  - Padrão:  morador ou cooperativa entram com CPF/CNPJ + senha
 *  - Coletor: entra apenas com o CPF (o back-end não exige senha nesta rota)
 */
const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [identificador, setIdentificador] = useState("");
  const [senha, setSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [erro, setErro] = useState("");

  /* A tela de login do coletor é aberta a partir do cartão "COLETOR" da home,
     que envia esta marcação junto com a navegação. */
  const ehLoginDeColetor = location.state?.type === "coletor";

  /**
   * Formata o que o usuário digita como CPF (000.000.000-00) ou como
   * CNPJ (00.000.000/0000-00), conforme a quantidade de dígitos informada.
   *
   * @param {Event} evento Evento de digitação do campo.
   */
  const handleIdentificadorChange = (evento) => {
    // Começa removendo tudo que não é número para reaplicar a máscara do zero.
    let valor = evento.target.value.replace(/\D/g, "");

    if (valor.length <= 11) {
      // Máscara de CPF: 000.000.000-00
      valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
      valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
      valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
      // Máscara de CNPJ: 00.000.000/0000-00
      valor = valor.substring(0, 14);
      valor = valor.replace(/^(\d{2})(\d)/, "$1.$2");
      valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
      valor = valor.replace(/\.(\d{3})(\d)/, ".$1/$2");
      valor = valor.replace(/(\d{4})(\d)/, "$1-$2");
    }

    setIdentificador(valor);
  };

  /**
   * Envia as credenciais para a API e, dando certo, abre a sessão.
   *
   * Após o login o usuário é levado ao painel do seu perfil — morador vai para
   * "Minha Conta", cooperativa para o painel de coletas e coletor para as
   * entregas dele.
   *
   * @param {Event} evento Envio do formulário.
   */
  const handleSubmit = async (evento) => {
    evento.preventDefault();

    // O coletor não informa senha, então esta validação não se aplica a ele.
    if (!ehLoginDeColetor && senha.length < TAMANHO_MINIMO_DA_SENHA) {
      setErro(`A senha deve ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres.`);
      return;
    }

    setErro("");

    try {
      /* O coletor foi cadastrado com o CPF sem pontuação, enquanto morador e
         cooperativa foram salvos com a máscara. Por isso o documento é enviado
         em formatos diferentes conforme o fluxo. */
      const documento = ehLoginDeColetor
        ? identificador.replace(/\D/g, "")
        : identificador;

      const usuario = await requisitar(
        ehLoginDeColetor ? rotas.loginColetor() : rotas.login(),
        {
          metodo: "POST",
          corpo: ehLoginDeColetor ? { documento } : { documento, senha },
        }
      );

      // Guarda a sessão e avisa o cabeçalho, que passa a mostrar o nome.
      salvarUsuarioLogado(usuario);

      // TODO: padronizar o retorno visual da aplicação. Hoje convivem três
      // formas de avisar o usuário (alert nativo, SweetAlert2 e react-toastify);
      // o alert abaixo foi mantido para não alterar o comportamento atual.
      alert(`Bem-vindo, ${usuario.nome}!`);

      navigate(rotaDoPainel(usuario));
    } catch (falha) {
      // A mensagem vem do próprio back-end ("Senha incorreta!", por exemplo).
      // Se o servidor estiver desligado, o fetch falha antes e cai aqui também.
      console.error("Falha no login:", falha);
      setErro(falha.message || "CPF/CNPJ ou senha incorretos.");
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-fixed px-5 pb-10 pt-[100px]
                 bg-gradient-to-br from-menta-100 via-menta-200 to-menta-300"
    >
      <div className="w-full max-w-[400px] rounded-xl bg-white p-10 text-center shadow-[0_10px_25px_rgba(0,0,0,0.2)]">
        {/* Identidade visual da aplicação */}
        <div>
          <span className="text-[40px]">🌿</span>
          <h2 className="mb-[5px] mt-2.5 text-[28px] text-eco-800">EcoTech</h2>
          <p className="mb-[30px] text-sm text-[#666]">
            Sistema de Resíduos Eletrônicos
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Documento: CPF para o coletor, CPF ou CNPJ para os demais */}
          <div className="mb-5 text-left">
            <label htmlFor="identificador" className={CLASSES_ROTULO}>
              {ehLoginDeColetor ? "CPF" : "CPF ou CNPJ"}
            </label>
            <input
              type="text"
              id="identificador"
              placeholder={
                ehLoginDeColetor ? "Digite seu CPF" : "Digite seu CPF ou CNPJ"
              }
              value={identificador}
              onChange={handleIdentificadorChange}
              required
              maxLength={ehLoginDeColetor ? 14 : 18}
              className={CLASSES_CAMPO}
            />
          </div>

          {/* Senha: escondida no fluxo do coletor */}
          {!ehLoginDeColetor && (
            <div className="mb-5 text-left">
              <label htmlFor="senha" className={CLASSES_ROTULO}>
                Senha
              </label>

              <div className="relative flex w-full items-center">
                <input
                  type={senhaVisivel ? "text" : "password"}
                  id="senha"
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => {
                    setSenha(e.target.value);
                    // Limpa o aviso assim que a senha atinge o tamanho mínimo.
                    if (e.target.value.length >= TAMANHO_MINIMO_DA_SENHA) {
                      setErro("");
                    }
                  }}
                  required
                  className={`${CLASSES_CAMPO} pr-[45px]`}
                />

                {/* Botão do olhinho — alterna entre mostrar e esconder a senha */}
                <button
                  type="button"
                  onClick={() => setSenhaVisivel(!senhaVisivel)}
                  aria-label={senhaVisivel ? "Esconder senha" : "Mostrar senha"}
                  className="absolute right-[15px] top-1/2 z-[1] flex -translate-y-1/2
                             cursor-pointer items-center justify-center border-0 bg-transparent
                             p-0 text-[1.1rem] text-[#666] hover:text-eco-800"
                >
                  <i className={`fas ${senhaVisivel ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
              </div>
            </div>
          )}

          {erro && (
            <span className="mt-[5px] block text-xs text-[#ff4d4d]">{erro}</span>
          )}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-md border-0 bg-eco-800 p-[14px]
                       text-base font-bold text-white transition-colors duration-300
                       hover:bg-eco-850"
          >
            Entrar
          </button>
        </form>

        <div className="mt-[25px] flex flex-col gap-2.5 text-sm">
          <a href="/forgot" className="text-[#33cf48] no-underline hover:underline">
            Esqueceu a senha?
          </a>
          <span>
            Não tem conta?{" "}
            <Link to="/cadastro" className="text-[#33cf48] no-underline hover:underline">
              Cadastre-se
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
