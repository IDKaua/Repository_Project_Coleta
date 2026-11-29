import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import { rotas, WS_URL } from "../../../services/api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

<<<<<<< HEAD
const API_BASE = "http://localhost:8080";
const ECO_LOC = [-9.654, -35.7315];
const ARRIVAL_M = 60;
=======
// Endereco do back-end e do WebSocket vem do modulo central de API.
const ECO_LOC          = [-9.654, -35.7315];
const ARRIVAL_M        = 60;
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

/* Marcadores do mapa.
   O Leaflet monta estes ícones a partir de HTML em texto, fora do React — por
   isso são classes numa string, e não JSX. O Tailwind encontra utilitários
   dentro de strings de arquivos .jsx, então as classes abaixo são geradas
   normalmente. Antes, este HTML dependia da classe `.mapa-icon`, que morava no
   CSS da tela de rastreio: o ícone daqui quebrava se aquele arquivo saísse
   do projeto. Agora cada tela é dona da aparência dos próprios marcadores. */
const CLASSES_DO_MARCADOR =
  "flex h-11 w-11 items-center justify-center rounded-full border-[3px] " +
  "border-white font-extrabold font-['Segoe_UI',sans-serif]";

/** Botões de ação sobrepostos ao mapa (iniciar, parar e confirmar). */
const CLASSES_BOTAO_MAPA =
  "cursor-pointer rounded-lg border-0 py-3 font-bold text-white shadow-[0_4px_6px_rgba(0,0,0,0.2)]";

const truckIcon = L.divIcon({
  className: "",
<<<<<<< HEAD
  html: `<div class="mapa-icon mapa-icon--truck">🚛</div>`,
=======
  html: `<div class="${CLASSES_DO_MARCADOR} bg-info text-xl shadow-[0_3px_14px_rgba(74,144,226,0.55)]">🚛</div>`,
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
  iconSize: [48, 48],
  iconAnchor: [24, 24],
});

const coletaIcon = L.divIcon({
  className: "",
<<<<<<< HEAD
  html: `<div class="mapa-icon mapa-icon--coleta" style="background:#27ae60; color:white; border-radius:50%; width:44px; height:44px; display:flex; align-items:center; justify-content:center; font-size:20px; box-shadow:0 4px 10px rgba(0,0,0,0.3); border:2px solid white;">📦</div>`,
=======
  html: `<div class="${CLASSES_DO_MARCADOR} border-2 bg-[#27ae60] text-xl text-white shadow-[0_4px_10px_rgba(0,0,0,0.3)]">📦</div>`,
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
  iconSize: [44, 44],
  iconAnchor: [22, 44],
  popupAnchor: [0, -46],
});

function haversine([lat1, lon1], [lat2, lon2]) {
  const R = 6_371_000;
  const r = (d) => (d * Math.PI) / 180;
  const a =
    Math.sin(r(lat2 - lat1) / 2) ** 2 +
    Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function buscarRota(from, to) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson&annotations=true`;
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    const data = await res.json();
    if (data.routes?.[0]) {
      return data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]);
    }
  } catch (e) {
    console.error("Erro OSRM:", e);
  }
  return [];
}

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 500);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

function AjustarCamera({ userLoc, truckPos }) {
  const map = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    if (!userLoc || !truckPos) return;
    if (!fitted.current) {
      map.fitBounds(L.latLngBounds([userLoc, truckPos]), {
        padding: [50, 50],
        animate: true,
      });
      fitted.current = true;
    } else {
      map.panTo(truckPos, { animate: true, duration: 0.6 });
    }
  }, [truckPos, userLoc, map]);

  return null;
}

const MapCard = ({ coleta, coletaId, onChegou, onFinalizada, coletado }) => {
  const [destinoLoc, setDestinoLoc] = useState(() => {
    if (coleta?.latitude && coleta?.longitude) {
      return [coleta.latitude, coleta.longitude];
    }
    return null;
  });

  const [truckPos, setTruckPos] = useState(ECO_LOC);
  const [routeCoords, setRouteCoords] = useState([]);
  const [transmitindo, setTransmitindo] = useState(false);

<<<<<<< HEAD
  const truckPosRef = useRef(ECO_LOC);
  const chegouRef = useRef(false);
  const watchIdRef = useRef(null);
  const stompClientRef = useRef(null);
  const onChegouRef = useRef(onChegou);
  const destinoLocRef = useRef(destinoLoc);
=======
  /* Motivo pelo qual a localização não pôde ser obtida. Fica vazio quando
     está tudo bem — e é o que impede a tela de mentir que está transmitindo. */
  const [erroGps, setErroGps] = useState("");

  const truckPosRef          = useRef(ECO_LOC);
  const chegouRef            = useRef(false);
  const watchIdRef           = useRef(null); 
  const stompClientRef       = useRef(null);
  const onChegouRef          = useRef(onChegou);
  const onFinalizadaRef      = useRef(onFinalizada);
  const destinoLocRef        = useRef(destinoLoc);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
  const ultimaPosicaoRotaRef = useRef(null);
  const cronometroRef = useRef(null);

<<<<<<< HEAD
  useEffect(() => {
    onChegouRef.current = onChegou;
  }, [onChegou]);

  useEffect(() => {
    destinoLocRef.current = destinoLoc;
  }, [destinoLoc]);
=======
  useEffect(() => { onChegouRef.current = onChegou; }, [onChegou]);
  useEffect(() => { onFinalizadaRef.current = onFinalizada; }, [onFinalizada]);
  useEffect(() => { destinoLocRef.current = destinoLoc; }, [destinoLoc]);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

  /* Descobre o destino da coleta.
     Caminho rápido: a coleta já traz latitude e longitude, gravadas quando o
     morador marcou o ponto no mapa. Caminho lento: coletas antigas só têm o
     endereço em texto, e aí é preciso consultar o Nominatim.

     O ESLint alerta sobre o setState direto no efeito do caminho rápido. Aqui
     é aceitável: roda uma vez por coleta recebida, e o valor depende de uma
     propriedade externa que pode chegar depois da primeira renderização. */
  useEffect(() => {
    if (coleta?.latitude && coleta?.longitude) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDestinoLoc([coleta.latitude, coleta.longitude]);
    } else if (coleta && coleta.endereco) {
      const enderecoLimpo = coleta.endereco.split(" (Ref:")[0];
      fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(enderecoLimpo)}&format=json&limit=1`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data && data.length > 0) {
            setDestinoLoc([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
          }
        })
        .catch((err) => console.error("Erro geocoding:", err));
    }
  }, [coleta]);

  const atualizarTruck = useCallback(async (novaPosicao) => {
    if (chegouRef.current) return;
    truckPosRef.current = novaPosicao;
    setTruckPos([...novaPosicao]);

    const destinoAtual = destinoLocRef.current;
    if (!destinoAtual) return;

    const distAtual = haversine(novaPosicao, destinoAtual);

    if (distAtual <= ARRIVAL_M) {
      chegouRef.current = true;
      setRouteCoords([]);
      if (onChegouRef.current) onChegouRef.current();
      return;
    }

    if (
      !ultimaPosicaoRotaRef.current ||
      haversine(ultimaPosicaoRotaRef.current, novaPosicao) > 5
    ) {
      ultimaPosicaoRotaRef.current = novaPosicao;
      setRouteCoords([]);
      try {
        const rota = await buscarRota(novaPosicao, destinoAtual);
        if (rota.length > 1) setRouteCoords(rota);
<<<<<<< HEAD
      } catch {}
=======
      } catch (erro) {
        // A rota e um extra: se o servico de rotas falhar, o mapa continua
        // funcionando com a posicao do caminhao.
        console.error("Erro ao recalcular a rota:", erro);
      }
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
    }
  }, []);

  useEffect(() => {
    if (!coletaId) return;
    const socket = new SockJS(WS_URL);
    const stompClient = Stomp.over(socket);
    stompClient.debug = () => {};
<<<<<<< HEAD
=======

    /* Sem isto, uma queda de rede encerra a transmissão em silêncio e ela não
       volta — o coletor segue dirigindo achando que está sendo acompanhado.
       Com o atraso configurado, a biblioteca tenta reconectar sozinha. */
    stompClient.reconnect_delay = 5000;
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

    stompClient.connect({}, () => {
      stompClientRef.current = stompClient;
    });

    return () => {
      if (stompClientRef.current) stompClientRef.current.disconnect();
    };
  }, [coletaId]);

  const iniciarRotaReal = () => {
<<<<<<< HEAD
    if (!("geolocation" in navigator)) {
      alert("Seu navegador não suporta GPS.");
      return;
    }
    if (!coletaId) {
      alert("Erro: ID da coleta não encontrado.");
=======
    if (!('geolocation' in navigator)) {
      setErroGps("Este navegador não oferece localização.");
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      return;
    }

    /* O GPS do navegador só funciona em contexto seguro: https:// ou
       localhost. Aberto pelo IP da rede (http://192.168...), a chamada falha
       com uma mensagem genérica que não explica nada. Melhor barrar antes e
       dizer o que fazer. */
    if (!window.isSecureContext) {
      setErroGps(
        "A localização só funciona em HTTPS ou localhost. Abra esta página pelo endereço https://."
      );
      return;
    }

    if (!coletaId) {
      setErroGps("Coleta não identificada. Recarregue a página.");
      return;
    }

    setErroGps("");
    setTransmitindo(true);
    let ultimaPosicaoConhecida = null;

<<<<<<< HEAD
    watchIdRef.current = navigator.geolocation.watchPosition(
      (posicao) => {
        ultimaPosicaoConhecida = [
          posicao.coords.latitude,
          posicao.coords.longitude,
        ];
=======
    // Fica lendo o GPS continuamente enquanto a rota estiver ativa
    watchIdRef.current = navigator.geolocation.watchPosition(
      (posicao) => {
        setErroGps("");
        ultimaPosicaoConhecida = [posicao.coords.latitude, posicao.coords.longitude];
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      },
      (erro) => {
        /* Antes isto era só um console.error, e a tela continuava mostrando
           "Parar" como se estivesse transmitindo. O coletor dirigia achando
           que o morador o acompanhava, e ninguém entendia o que houve.

           A reação depende do tipo de falha:

           - Permissão negada é definitiva. Insistir não adianta, então a
             transmissão é encerrada e o coletor precisa liberar o acesso.

           - Sinal fraco ou demora são passageiros — acontece em túnel, garagem
             e prédio. O watchPosition continua tentando por conta própria, e
             derrubar a rota a cada tropeço seria pior que o problema. Aqui só
             avisamos; assim que uma posição chegar, o aviso some sozinho. */
        console.error("Erro de GPS:", erro);

        if (erro.code === erro.PERMISSION_DENIED) {
          pararRota();
          setErroGps(
            "Permissão de localização negada. Libere o acesso no navegador e tente novamente."
          );
          return;
        }

        setErroGps(
          erro.code === erro.TIMEOUT
            ? "Procurando sinal de GPS... verifique se a localização do aparelho está ligada."
            : "Sinal de GPS indisponível no momento. Continuando a tentar."
        );
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15_000 }
    );

    cronometroRef.current = setInterval(async () => {
      if (ultimaPosicaoConhecida) {
        await atualizarTruck(ultimaPosicaoConhecida);

        if (stompClientRef.current && stompClientRef.current.connected) {
          /* Publica em /app/... e não direto em /topic/...
             O prefixo /app entrega a mensagem ao RastreioController do Java,
             que a repassa ao tópico. Publicar direto no tópico também
             funciona — o broker repassa —, mas pula o servidor por completo:
             ninguém valida quem enviou nem guarda o trajeto. Passando pelo
             controller, essas duas coisas se tornam possíveis. */
          stompClientRef.current.send(
            `/app/rastreio/${coletaId}/atualizar`,
            {},
            JSON.stringify({
              lat: ultimaPosicaoConhecida[0],
              lng: ultimaPosicaoConhecida[1],
            })
          );
        }
      }
    }, 1000);
  };

  const pararRota = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (cronometroRef.current) {
      clearInterval(cronometroRef.current);
      cronometroRef.current = null;
    }
    setTransmitindo(false);
  };

  const handleFinalizar = async () => {
    if (!window.confirm("Confirmar que o material foi coletado com sucesso?"))
      return;

    try {
<<<<<<< HEAD
      const response = await fetch(
        `${API_BASE}/api/coletas/finalizar/${coletaId}`,
        { method: "PUT" }
      );
=======
      // O back-end confere se quem finaliza é mesmo o coletor desta coleta
      const response = await fetch(rotas.finalizarColeta(coletaId), {
        method: "PUT"
      });
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e

      if (response.ok) {
        alert("✨ Coleta finalizada com sucesso!");
        pararRota();
<<<<<<< HEAD
        if (onChegouRef.current) onChegouRef.current();
      } else {
        alert("Erro ao finalizar a coleta no servidor.");
      }
    } catch {
=======

        // Avisa a tela do coletor que ESTA coleta acabou. É diferente de chegar
        // ao destino: só aqui o status virou COLETADO no banco.
        if (onFinalizadaRef.current) onFinalizadaRef.current();
      } else {
        alert("Erro ao finalizar a coleta no servidor.");
      }
    } catch (erro) {
      console.error("Erro ao finalizar a coleta:", erro);
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
      alert("Erro de conexão ao tentar finalizar.");
    }
  };

  useEffect(
    () => () => {
      if (watchIdRef.current)
        navigator.geolocation.clearWatch(watchIdRef.current);
      if (cronometroRef.current) clearInterval(cronometroRef.current);
    },
    []
  );

  return (
<<<<<<< HEAD
    <div
      style={{
        height: "500px",
        width: "100%",
        borderRadius: "16px",
        overflow: "hidden",
        position: "relative",
        border: "2px solid #e2e8f0",
      }}
    >
      <MapContainer
        center={ECO_LOC}
        zoom={14}
        style={{ height: "100%", width: "100%" }}
        zoomControl
        scrollWheelZoom
      >
=======
    <div className="relative h-[500px] w-full overflow-hidden rounded-2xl border-2 border-[#e2e8f0]">
      <MapContainer center={ECO_LOC} zoom={14} style={{ height: "100%", width: "100%" }} zoomControl scrollWheelZoom>
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
        <MapResizer />
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <AjustarCamera userLoc={destinoLoc} truckPos={truckPos} />

        {routeCoords.length > 1 && !coletado && (
          <Polyline
            positions={routeCoords}
            color="#4a90e2"
            weight={5}
            opacity={0.8}
          />
        )}

        {destinoLoc && (
          <Marker position={destinoLoc} icon={coletaIcon}>
            <Popup>📦 Ponto de Coleta</Popup>
          </Marker>
        )}

        <Marker position={truckPos} icon={truckIcon}></Marker>
      </MapContainer>

      {/* Aviso de falha na localização.
          Fica no topo do mapa, onde o coletor olha ao iniciar a rota — não no
          console, que ninguém abre enquanto dirige. */}
      {erroGps && (
        <div className="absolute left-1/2 top-4 z-[999] w-[85%] max-w-[420px] -translate-x-1/2 rounded-lg border border-[#fca5a5] bg-[#fee2e2] px-4 py-3 text-center text-[13px] font-semibold text-[#991b1b] shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
          {erroGps}
        </div>
      )}

      {/* Barra de ações flutuante sobre o mapa.
          O z-index alto é necessário: os painéis do próprio Leaflet ficam em
          z-index 400 e cobririam os botões. */}
      {!coletado && (
<<<<<<< HEAD
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 999,
            display: "flex",
            gap: "10px",
            width: "max-content",
          }}
        >
          {transmitindo ? (
            <>
              <button
                onClick={pararRota}
                style={{
                  padding: "12px 20px",
                  backgroundColor: "#ef4444",
                  color: "white",
                  fontWeight: "bold",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.2)",
                }}
              >
                ■ Parar
              </button>
              <button
                onClick={handleFinalizar}
                style={{
                  padding: "12px 20px",
                  backgroundColor: "#3b82f6",
                  color: "white",
                  fontWeight: "bold",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.2)",
                }}
              >
=======
        <div className="absolute bottom-5 left-1/2 z-[999] flex w-max -translate-x-1/2 gap-2.5">
          {transmitindo ? (
            <>
              <button onClick={pararRota} className={`${CLASSES_BOTAO_MAPA} bg-[#ef4444] px-5`}>
                ■ Parar
              </button>
              <button onClick={handleFinalizar} className={`${CLASSES_BOTAO_MAPA} bg-[#3b82f6] px-5`}>
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
                ✅ Confirmar Coleta
              </button>
            </>
          ) : (
<<<<<<< HEAD
            <button
              onClick={iniciarRotaReal}
              style={{
                padding: "12px 24px",
                backgroundColor: "#10b981",
                color: "white",
                fontWeight: "bold",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 6px rgba(0,0,0,0.2)",
              }}
            >
=======
            <button onClick={iniciarRotaReal} className={`${CLASSES_BOTAO_MAPA} bg-[#10b981] px-6`}>
>>>>>>> c7cc46c31e05d9fe8a7d6bf7c601e643298f541e
              ▶ Iniciar Rota (GPS Real)
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default MapCard;