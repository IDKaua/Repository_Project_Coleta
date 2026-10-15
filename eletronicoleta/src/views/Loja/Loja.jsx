import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import pontosService from "../../services/pontosService";
import { requisitar, rotas } from "../../services/api";
import { EVENTOS, lerUsuarioLogado, notificar } from "../../services/autenticacao";
import { logoDoParceiro } from "../../constants/parceiros";

/** Os três passos mostrados a quem chega na loja sem saber como funciona. */
const PASSOS = [
  { icone: "fas fa-truck", texto: "Solicite a coleta do seu lixo eletrônico" },
  { icone: "fas fa-star", texto: "Ganhe pontos quando a coleta for concluída" },
  { icone: "fas fa-ticket-alt", texto: "Troque os pontos por cupons dos parceiros" },
];

/** Etiqueta pequena dos cartões ("Vale 30 dias", "Restam 12"). */
const ETIQUETA =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold";

/** Cor e texto da etiqueta de estoque, conforme o que sobrou. */
const etiquetaDoEstoque = (estoque) => {
  if (estoque <= 0) return { texto: "Esgotado", classes: "bg-[#f3f4f6] text-[#6b7280]" };
  if (estoque <= 5) return { texto: `Últimas ${estoque}`, classes: "bg-[#fef3c7] text-[#92400e]" };
  return { texto: `Restam ${estoque}`, classes: "bg-eco-100 text-eco-700" };
};

/**
 * Cartão de um cupom da vitrine.
 *
 * @param {object}   cupom    Cupom como veio da API.
 * @param {object}   botao    { rotulo, habilitado } calculados pela página.
 * @param {boolean}  trocando Verdadeiro enquanto a troca deste cupom está em curso.
 * @param {Function} aoClicar Ação do botão.
 */
const CartaoDeCupom = ({ cupom, botao, trocando, aoClicar }) => {
  const logo = logoDoParceiro(cupom.parceiro);
  const estoque = etiquetaDoEstoque(cupom.estoque);

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border border-[#e8eee9] bg-white
                  shadow-[0_6px_20px_rgba(0,0,0,0.06)] transition-[transform,box-shadow] duration-300
                  hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.1)]
                  ${cupom.estoque <= 0 ? "opacity-70" : ""}`}
    >
      {/* Faixa com a logo do parceiro, nas cores da marca */}
      <div
        style={{ background: logo.fundo, color: logo.texto }}
        className="flex h-24 items-center justify-center border-b border-[#eef2ef] text-xl font-extrabold tracking-[0.3px]"
      >
        {logo.rotulo}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <h3 className="m-0 text-lg font-extrabold text-carvao-900">{cupom.titulo}</h3>
        <p className="m-0 text-sm leading-relaxed text-carvao-600">{cupom.descricao}</p>

        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <span className={`${ETIQUETA} bg-[#f3f4f6] text-[#4b5563]`}>
            <i className="fas fa-clock"></i> Vale {cupom.validadeDias} dias
          </span>
          <span className={`${ETIQUETA} ${estoque.classes}`}>
            <i className="fas fa-box"></i> {estoque.texto}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#f0f0f0] px-5 py-4">
        <span className="flex items-center gap-1.5 whitespace-nowrap text-lg font-extrabold text-eco-700">
          <i className="fas fa-star text-base text-[#f59e0b]"></i>
          {pontosService.formatarPontos(cupom.custo)}
        </span>

        <button
          type="button"
          onClick={aoClicar}
          disabled={!botao.habilitado || trocando}
          className="cursor-pointer rounded-lg border-0 bg-eco-600 px-4 py-2 text-sm font-bold text-white
                     transition-colors duration-200 hover:bg-eco-700
                     disabled:cursor-not-allowed disabled:bg-[#e5e7eb] disabled:text-[#6b7280]"
        >
          {trocando ? "Trocando..." : botao.rotulo}
        </button>
      </div>
    </article>
  );
};

/**
 * Loja de cupons.
 *
 * Aberta a qualquer visitante: quem não tem conta vê o que pode ganhar. Só o
 * morador troca, e quem confere saldo, estoque e validade é o back-end; a tela
 * só desabilita os botões para poupar um clique que seria recusado.
 */
const Loja = () => {
  const navigate = useNavigate();
  const usuario = lerUsuarioLogado();
  const ehMorador = usuario?.tipoUsuario === "MORADOR";

  const [cupons, setCupons] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [saldo, setSaldo] = useState(0);
  // Cupons dos quais o morador já tem um código ainda válido
  const [jaTem, setJaTem] = useState(new Set());
  const [trocandoId, setTrocandoId] = useState(null);

  /** Busca a vitrine e, para o morador, o saldo e os cupons que ele já tem. */
  const carregar = useCallback(async () => {
    try {
      const [vitrine, pontos, meusCupons] = await Promise.all([
        requisitar(rotas.cuponsDaLoja()),
        ehMorador ? pontosService.buscar() : null,
        ehMorador ? requisitar(rotas.meusCupons()) : null,
      ]);

      setCupons(Array.isArray(vitrine) ? vitrine : []);

      if (ehMorador) {
        setSaldo(pontos?.saldo ?? 0);
        setJaTem(new Set((meusCupons ?? []).filter((c) => !c.vencido).map((c) => c.cupomId)));
      }
      setErro(null);
    } catch (falha) {
      console.error("Erro ao carregar a loja:", falha);
      setErro("Não foi possível carregar a loja agora. Tente de novo em instantes.");
    } finally {
      setCarregando(false);
    }
  }, [ehMorador]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  /** O que o botão de cada cartão diz e se dá para clicar. */
  const botaoDoCupom = (cupom) => {
    if (!usuario) return { rotulo: "Entrar para trocar", habilitado: true };
    if (!ehMorador) return { rotulo: "Só para moradores", habilitado: false };
    if (cupom.estoque <= 0) return { rotulo: "Esgotado", habilitado: false };
    if (jaTem.has(cupom.id)) return { rotulo: "Você já tem", habilitado: false };
    if (saldo < cupom.custo) return { rotulo: `Faltam ${cupom.custo - saldo}`, habilitado: false };
    return { rotulo: "Trocar", habilitado: true };
  };

  /** Confirma, troca e mostra o código gerado. */
  const trocar = async (cupom) => {
    if (!usuario) {
      navigate("/login");
      return;
    }

    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: `Trocar ${pontosService.formatarPontos(cupom.custo)}?`,
      text: `${cupom.parceiro} · ${cupom.titulo}. O código vale por ${cupom.validadeDias} dias depois da troca.`,
      showCancelButton: true,
      confirmButtonText: "Trocar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#438e44",
      cancelButtonColor: "#6b7280",
    });
    if (!isConfirmed) return;

    setTrocandoId(cupom.id);
    try {
      const resgatado = await requisitar(rotas.trocarCupom(cupom.id), { metodo: "POST" });

      notificar(EVENTOS.PONTOS_ATUALIZADOS);
      await carregar();

      /* O código só tem letras maiúsculas, números e hífen (o back-end gera
         assim), então pode ir direto no HTML do aviso. */
      Swal.fire({
        icon: "success",
        title: "Cupom garantido!",
        html: `
          <p style="margin:0 0 12px">${cupom.parceiro} · ${cupom.titulo}</p>
          <div style="font-family:monospace;font-size:1.5rem;font-weight:800;letter-spacing:2px;
                      padding:14px;border:2px dashed #438e44;border-radius:12px;color:#2d8659">
            ${resgatado.codigo}
          </div>
          <p style="margin:12px 0 0;font-size:0.9rem;color:#5f6666">
            Vale até ${pontosService.formatarData(resgatado.venceEm)}.
            Ele fica guardado em Minha Conta, na aba Meus Cupons.
          </p>`,
        confirmButtonText: "Entendi",
        confirmButtonColor: "#438e44",
      });
    } catch (falha) {
      Swal.fire({
        icon: "error",
        title: "Não foi possível trocar",
        text: falha.message || "Tente novamente em instantes.",
        confirmButtonText: "Entendi",
      });
      // Estoque ou saldo podem ter mudado: mostra os números de agora
      carregar();
    } finally {
      setTrocandoId(null);
    }
  };

  return (
    <div className="min-h-screen bg-eco-200 pb-16 pt-cabecalho text-carvao-900">
      <main className="mx-auto w-full max-w-[1100px] px-4 pt-8 md:px-5">
        {/* ---------- Apresentação e saldo ---------- */}
        <section
          className="flex flex-col gap-6 rounded-3xl bg-gradient-to-r from-eco-950 to-eco-700 p-7
                     text-white shadow-[0_12px_30px_rgba(15,61,46,0.25)] md:flex-row md:items-center
                     md:justify-between md:p-10"
        >
          <div className="max-w-[560px]">
            <p className="m-0 mb-2 text-xs font-bold uppercase tracking-[3px] text-eco-400">
              Loja EcoTech
            </p>
            {/* text-white explícito: o h1 global do index.css tem cor própria */}
            <h1 className="m-0 mb-3 text-[clamp(1.6rem,3.5vw,2.3rem)] font-black leading-tight tracking-normal text-white">
              Troque seus pontos por cupons
            </h1>
            <p className="m-0 text-[0.95rem] leading-relaxed text-white/80">
              Cada coleta concluída rende pontos. Aqui eles viram descontos nas
              empresas parceiras da EcoTech.
            </p>
          </div>

          <div className="min-w-[230px] rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
            {ehMorador ? (
              <>
                <p className="m-0 text-[11px] font-bold uppercase tracking-[1px] text-white/70">
                  Seu saldo
                </p>
                <p className="m-0 mb-3 flex items-center gap-2 text-[1.9rem] font-black">
                  <i className="fas fa-star text-[1.4rem] text-[#fbbf24]"></i>
                  {pontosService.formatarPontos(saldo)}
                </p>
                <Link
                  to="/minha-conta"
                  state={{ aba: "cupons" }}
                  className="text-sm font-semibold text-eco-400 no-underline hover:underline"
                >
                  Ver meus cupons <i className="fas fa-arrow-right text-xs"></i>
                </Link>
              </>
            ) : usuario ? (
              <p className="m-0 text-sm text-white/85">
                A troca de pontos é para moradores. Entre com uma conta de morador
                para trocar.
              </p>
            ) : (
              <>
                <p className="m-0 mb-3 text-sm text-white/85">
                  Entre na sua conta para ver o saldo e trocar seus pontos.
                </p>
                <Link
                  to="/login"
                  className="inline-block rounded-lg bg-white px-4 py-2 text-sm font-bold text-eco-800 no-underline
                             transition-colors duration-200 hover:bg-eco-100"
                >
                  Fazer login
                </Link>
              </>
            )}
          </div>
        </section>

        {/* ---------- Como funciona ---------- */}
        <ol className="m-0 mt-6 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3">
          {PASSOS.map((passo, indice) => (
            <li
              key={passo.texto}
              className="flex items-center gap-3 rounded-xl bg-white/70 px-4 py-3 text-left text-sm font-semibold text-carvao-700"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-eco-600 text-white">
                <i className={passo.icone}></i>
              </span>
              <span>
                {indice + 1}. {passo.texto}
              </span>
            </li>
          ))}
        </ol>

        {/* ---------- Vitrine ---------- */}
        <div className="mb-4 mt-10 flex flex-wrap items-end justify-between gap-2">
          <h2 className="m-0 text-xl font-extrabold text-carvao-800">Cupons disponíveis</h2>
          <p className="m-0 flex items-center gap-1.5 text-xs text-carvao-600">
            <i className="fas fa-info-circle"></i>
            Demonstração: a EcoTech é um projeto acadêmico e os códigos não valem nas lojas.
          </p>
        </div>

        {carregando ? (
          <p className="py-16 text-center text-carvao-600">Carregando cupons...</p>
        ) : erro ? (
          <p className="py-16 text-center text-carvao-600">{erro}</p>
        ) : cupons.length === 0 ? (
          <p className="py-16 text-center text-carvao-600">Nenhum cupom na loja no momento.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cupons.map((cupom) => (
              <CartaoDeCupom
                key={cupom.id}
                cupom={cupom}
                botao={botaoDoCupom(cupom)}
                trocando={trocandoId === cupom.id}
                aoClicar={() => trocar(cupom)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Loja;
