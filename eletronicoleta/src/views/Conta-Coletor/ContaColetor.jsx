import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { User, CheckCircle2, Truck, PackageCheck, CalendarDays, MapPin } from "lucide-react";
import { requisitar, rotas, urlDaFotoDePerfil } from "../../services/api";
import { reduzirImagem } from "../../services/imagens";
import { lerUsuarioLogado, salvarUsuarioLogado } from "../../services/autenticacao";
import { STATUS } from "../../constants/statusColeta";

const MENU = [
  { chave: "perfil", rotulo: "Meu Perfil", Icone: User },
  { chave: "historico", rotulo: "Coletas Realizadas", Icone: CheckCircle2 },
];

const formatarCPF = (valor) => {
  if (!valor) return "—";
  const digitos = valor.replace(/\D/g, "").slice(0, 11);
  if (digitos.length !== 11) return valor;
  return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

const formatarTelefone = (valor) => {
  if (!valor) return "";
  const numeros = valor.replace(/\D/g, "").slice(0, 11);
  return numeros.length <= 10
    ? numeros.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim()
    : numeros.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
};

const formatarData = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${d.toLocaleDateString("pt-BR")} às ${d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

const ehConcluida = (status) =>
  status === STATUS.COLETADO || status === STATUS.EM_TRIAGEM || status === STATUS.DESTINADO;

const ContaColetor = () => {
  const navigate = useNavigate();
  const [abaAtiva, setAbaAtiva] = useState("perfil");

  const [usuario, setUsuario] = useState(() => lerUsuarioLogado() || {});
  const [dadosColetor, setDadosColetor] = useState(null);
  const [coletas, setColetas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [telefone, setTelefone] = useState(() => formatarTelefone(lerUsuarioLogado()?.telefone || ""));
  const [endereco, setEndereco] = useState(() => lerUsuarioLogado()?.endereco || "");
  const [salvando, setSalvando] = useState(false);

  const [fotoUrl, setFotoUrl] = useState(() => urlDaFotoDePerfil(lerUsuarioLogado()));
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const inputFotoRef = useRef(null);

  useEffect(() => {
    let cancelado = false;

    const carregar = async () => {
      try {
        const [perfil, lista] = await Promise.all([
          requisitar(rotas.perfilColetor()),
          requisitar(rotas.minhasColetas()),
        ]);

        if (cancelado) return;
        if (perfil) setDadosColetor(perfil);
        if (Array.isArray(lista)) {
          const concluidas = lista
            .filter((c) => ehConcluida(c.status))
            .sort((a, b) => {
              const da = new Date(a.etapas?.coletadaEm || 0).getTime();
              const db = new Date(b.etapas?.coletadaEm || 0).getTime();
              return db - da;
            });
          setColetas(concluidas);
        }
      } catch (erro) {
        console.error("Erro ao carregar perfil do coletor:", erro);
      } finally {
        if (!cancelado) setCarregando(false);
      }
    };

    carregar();
    return () => {
      cancelado = true;
    };
  }, []);

  const handleTrocarFoto = async (evento) => {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;

    try {
      setEnviandoFoto(true);
      const compactada = await reduzirImagem(arquivo);
      const corpo = new FormData();
      corpo.append("foto", compactada);

      const resposta = await requisitar(rotas.fotoDePerfil(), {
        metodo: "PUT",
        corpo,
      });

      const atualizado = { ...usuario, fotoVersao: resposta?.fotoVersao ?? Date.now() };
      salvarUsuarioLogado(atualizado);
      setUsuario(atualizado);
      setFotoUrl(urlDaFotoDePerfil(atualizado));
      toast.success("Foto atualizada com sucesso!");
    } catch (erro) {
      toast.error(erro.message || "Não foi possível atualizar a foto.");
    } finally {
      setEnviandoFoto(false);
      evento.target.value = "";
    }
  };

  const handleSalvarDados = async (evento) => {
    evento.preventDefault();
    const digitosTelefone = telefone.replace(/\D/g, "");
    if (digitosTelefone.length < 10) {
      toast.error("Informe um telefone válido (mín. 10 dígitos).");
      return;
    }
    if (!endereco.trim()) {
      toast.error("Informe o seu endereço.");
      return;
    }

    try {
      setSalvando(true);
      const resposta = await requisitar(rotas.atualizarPerfil(), {
        metodo: "PUT",
        corpo: { telefone, endereco: endereco.trim() },
      });

      const atualizado = { ...usuario, ...resposta };
      salvarUsuarioLogado(atualizado);
      setUsuario(atualizado);
      toast.success("Dados atualizados com sucesso!");
    } catch (erro) {
      toast.error(erro.message || "Não foi possível salvar os dados.");
    } finally {
      setSalvando(false);
    }
  };

  const agora = new Date();
  const coletasNoMes = coletas.filter((c) => {
    const data = c.etapas?.coletadaEm ? new Date(c.etapas.coletadaEm) : null;
    return data && data.getMonth() === agora.getMonth() && data.getFullYear() === agora.getFullYear();
  }).length;

  const totalItens = coletas.reduce((soma, c) => soma + (Number(c.quantidade) || 1), 0);

  return (
    <div className="flex min-h-screen bg-[#dcf2e3] pt-cabecalho font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]">
      <div className="flex w-full flex-col md:flex-row">
        <aside
          className="sticky top-cabecalho z-[1050] flex w-full shrink-0 flex-col border-b border-[#e5e7eb] bg-white
                     md:z-auto md:h-[calc(100vh-var(--spacing-cabecalho))] md:w-60 md:overflow-y-auto
                     md:border-b-0 md:border-r"
        >
          <div className="hidden items-center gap-2.5 border-b border-[#e5e7eb] px-[22px] py-6 text-xl font-extrabold text-carvao-800 md:flex">
            <span className="text-2xl text-eco-600">♺</span>
            <span className="tracking-[1px]">EcoTech</span>
          </div>

          <div className="flex gap-2 overflow-x-auto px-4 py-2.5 md:block md:overflow-visible md:p-3">
            <p className="hidden px-3 pb-2 pt-2.5 text-[10px] font-bold uppercase tracking-[3px] text-[#9ca3af] md:block">
              Coletor
            </p>

            {MENU.map((item) => {
              const estaAtivo = abaAtiva === item.chave;
              return (
                <button
                  key={item.chave}
                  type="button"
                  onClick={() => setAbaAtiva(item.chave)}
                  className={`flex w-auto shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-[10px]
                              border-0 px-[14px] py-2 text-left text-sm transition-all duration-200
                              md:mb-1 md:w-full md:py-[11px]
                              ${
                                estaAtivo
                                  ? "bg-eco-600 font-bold text-white shadow-[0_4px_12px_rgba(67,142,68,0.25)]"
                                  : "bg-transparent font-medium text-[#4b5563] hover:bg-eco-50 hover:text-eco-600"
                              }`}
                >
                  <item.Icone size={18} className="shrink-0" /> {item.rotulo}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => navigate("/coletor")}
              className="flex w-auto shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-[10px]
                         border-0 bg-transparent px-[14px] py-2 text-left text-sm font-medium text-eco-700
                         transition-all duration-200 hover:bg-eco-50 md:mt-4 md:w-full md:border-t md:border-[#e5e7eb] md:pt-4 md:py-[11px]"
            >
              <MapPin size={18} className="shrink-0" /> Voltar para Minha Rota
            </button>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col items-center px-4 pb-[50px] pt-6 md:px-12 md:pt-9">
          <h1 className="mb-6 text-center text-[1.35rem] font-extrabold uppercase leading-tight tracking-[2px] text-carvao-800 md:text-[1.75rem] md:tracking-[3px]">
            Conta do Coletor
          </h1>

          {/* Resumo operacional do coletor */}
          <div className="mb-6 grid w-full max-w-[800px] grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3.5 rounded-2xl border border-[#e8e8e8] bg-white p-4 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="m-0 text-xs font-semibold uppercase text-[#6b7280]">Coletas Concluídas</p>
                <p className="m-0 text-2xl font-extrabold text-carvao-900">{coletas.length}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#e8e8e8] bg-white p-4 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-eco-50 text-eco-700">
                <CalendarDays size={22} />
              </div>
              <div>
                <p className="m-0 text-xs font-semibold uppercase text-[#6b7280]">Neste Mês</p>
                <p className="m-0 text-2xl font-extrabold text-carvao-900">{coletasNoMes}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#e8e8e8] bg-white p-4 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] text-[#d97706]">
                <PackageCheck size={22} />
              </div>
              <div>
                <p className="m-0 text-xs font-semibold uppercase text-[#6b7280]">Itens Recolhidos</p>
                <p className="m-0 text-2xl font-extrabold text-carvao-900">{totalItens}</p>
              </div>
            </div>
          </div>

          <div className="w-full max-w-[800px] rounded-[20px] border border-[#e8e8e8] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] md:p-10">
            {abaAtiva === "perfil" ? (
              <div>
                <div className="mb-6 flex flex-col items-center gap-4 border-b border-[#f0f0f0] pb-6 sm:flex-row">
                  <div className="relative">
                    {fotoUrl ? (
                      <img
                        src={fotoUrl}
                        alt={usuario.nome || "Coletor"}
                        className="h-20 w-20 rounded-full border-2 border-eco-500 object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-eco-100 text-2xl font-bold text-eco-700">
                        {(usuario.nome || "C").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <h2 className="m-0 text-xl font-bold text-carvao-900">{usuario.nome || "Coletor"}</h2>
                    <p className="m-0 mt-1 flex items-center justify-center gap-1.5 text-sm text-[#6b7280] sm:justify-start">
                      <Truck size={16} className="text-eco-600" />
                      <span>
                        {dadosColetor?.cooperativaNome
                          ? `Cooperativa: ${dadosColetor.cooperativaNome}`
                          : "Coletor cadastrado"}
                        {dadosColetor?.placaVeiculo ? ` · Placa: ${dadosColetor.placaVeiculo}` : ""}
                      </span>
                    </p>
                  </div>

                  <input
                    ref={inputFotoRef}
                    type="file"
                    accept="image/*"
                    onChange={handleTrocarFoto}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={enviandoFoto}
                    onClick={() => inputFotoRef.current?.click()}
                    className="cursor-pointer rounded-lg border border-eco-600 bg-white px-4 py-2 text-sm font-semibold text-eco-700 transition hover:bg-eco-50 disabled:opacity-60"
                  >
                    {enviandoFoto ? "Enviando..." : "Alterar Foto"}
                  </button>
                </div>

                <form onSubmit={handleSalvarDados} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#6b7280]">CPF</label>
                    <input
                      type="text"
                      readOnly
                      value={formatarCPF(usuario.documento || dadosColetor?.documento)}
                      className="w-full rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-3.5 py-2.5 text-sm text-[#6b7280]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#6b7280]">E-mail</label>
                    <input
                      type="text"
                      readOnly
                      value={usuario.email || dadosColetor?.email || "—"}
                      className="w-full rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-3.5 py-2.5 text-sm text-[#6b7280]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#6b7280]">
                      Cooperativa Vinculada
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={dadosColetor?.cooperativaNome || "—"}
                      className="w-full rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-3.5 py-2.5 text-sm text-[#6b7280]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#6b7280]">
                      Placa do Veículo
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={dadosColetor?.placaVeiculo || "—"}
                      className="w-full rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-3.5 py-2.5 text-sm font-semibold uppercase text-carvao-800"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#374151]">Telefone</label>
                    <input
                      type="text"
                      value={telefone}
                      onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                      className="w-full rounded-lg border border-[#d1d5db] px-3.5 py-2.5 text-sm text-carvao-900 focus:border-eco-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#374151]">Endereço</label>
                    <input
                      type="text"
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      className="w-full rounded-lg border border-[#d1d5db] px-3.5 py-2.5 text-sm text-carvao-900 focus:border-eco-600 focus:outline-none"
                    />
                  </div>

                  <div className="mt-2 md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={salvando}
                      className="cursor-pointer rounded-lg border-0 bg-eco-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-eco-700 disabled:opacity-60"
                    >
                      {salvando ? "Salvando..." : "Salvar Alterações"}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                <h2 className="m-0 mb-4 text-lg font-bold text-carvao-900">
                  Histórico de Coletas Concluídas
                </h2>

                {carregando ? (
                  <p className="text-sm text-[#6b7280]">Carregando coletas...</p>
                ) : coletas.length === 0 ? (
                  <p className="rounded-xl bg-[#f9fafb] p-6 text-center text-sm text-[#6b7280]">
                    Você ainda não concluiu nenhuma coleta.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#e5e7eb] text-xs uppercase text-[#6b7280]">
                          <th className="px-3 py-3">Solicitação</th>
                          <th className="px-3 py-3">Equipamento</th>
                          <th className="px-3 py-3">Morador / Local</th>
                          <th className="px-3 py-3">Concluída em</th>
                          <th className="px-3 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {coletas.map((coleta) => (
                          <tr key={coleta.id} className="border-b border-[#f3f4f6] hover:bg-[#f9fafb]">
                            <td className="px-3 py-3 font-bold text-eco-700">#{coleta.id}</td>
                            <td className="px-3 py-3">
                              <div className="font-semibold text-carvao-900">{coleta.tipoResiduo}</div>
                              <div className="text-xs text-[#6b7280]">
                                {coleta.quantidade ?? 1} item(ns)
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <div className="font-medium text-carvao-900">
                                {coleta.morador?.nome || coleta.nome || "Morador"}
                              </div>
                              <div className="text-xs text-[#6b7280]">{coleta.endereco}</div>
                            </td>
                            <td className="px-3 py-3 text-xs text-[#4b5563]">
                              {formatarData(coleta.etapas?.coletadaEm)}
                            </td>
                            <td className="px-3 py-3">
                              <span className="inline-block rounded-lg bg-[#dcfce7] px-2.5 py-1 text-xs font-bold text-[#15803d]">
                                Coleta Concluída
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ContaColetor;
