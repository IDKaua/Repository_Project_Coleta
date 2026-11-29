import React, { useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import { requisitar, rotas, WS_URL } from "../../services/api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Endereco do back-end e do WebSocket vem do modulo central de API.
const ECO_LOC          = [-9.654, -35.7315];
const ARRIVAL_M        = 60;

/* Sem receber posição por mais tempo que isto, a transmissão é dada como
   interrompida — o coletor pode ter perdido sinal ou fechado a tela. */
const SEM_SINAL_APOS_S = 30;

/* Marcadores do mapa.
   O Leaflet gera estes elementos a partir de HTML em texto, fora do React, por
   isso as classes vêm como string. O Tailwind encontra utilitários dentro de
   strings em arquivos .jsx, então elas são geradas normalmente. */
const CLASSES_DO_MARCADOR =
  "flex h-11 w-11 items-center justify-center rounded-full border-[3px] " +
  "border-white font-extrabold font-['Segoe_UI',sans-serif]";

const truckIcon = L.divIcon({
  className: "",
  html: `<div class="${CLASSES_DO_MARCADOR} bg-info text-xl shadow-[0_3px_14px_rgba(74,144,226,0.55)]">🚛</div>`,
  iconSize:   [44, 44],
  iconAnchor: [22, 22],
  popupAnchor:[0, -26],
});

const coletaIcon = L.divIcon({
  className: "",
  html: `<div class="${CLASSES_DO_MARCADOR} border-2 bg-[#27ae60] text-xl text-white shadow-[0_4px_10px_rgba(0,0,0,0.3)]">📦</div>`,
  iconSize:   [44, 44],
  iconAnchor: [22, 44],
  popupAnchor:[0, -46],
});

function haversine([lat1, lon1], [lat2, lon2]) {
  const R = 6_371_000;
  const r = d => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function buscarRota(from, to) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson&annotations=true`;
  const res  = await fetch(url, { signal: AbortSignal.timeout(12_000) });
  const data = await res.json();
  if (data.routes?.[0]) {
    return {
      coords:  data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]),
      duracao: data.routes[0].duration,   
      distancia: data.routes[0].distance, 
    };
  }
  return null;
}

function AjustarCamera({ destino, truckPos }) {
  const map    = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    if (!destino || !truckPos) return;
    if (!fitted.current) {
      map.fitBounds(L.latLngBounds([destino, truckPos]), { padding: [70, 70], animate: true });
      fitted.current = true;
    } else {
      map.panTo(truckPos, { animate: true, duration: 0.6 });
    }
  }, [truckPos, destino, map]);

  return null;
}

const MapaRastreio = ({ coletaId, status, coletaCoords, onProgress, onChegou }) => {
  /* Sem posição até o coletor transmitir a primeira. Antes nascia num ponto
     fixo no código (ECO_LOC), e o morador via um caminhão parado num lugar
     que não tinha relação com ninguém — parecia falha, era invenção. */
  const [truckPos, setTruckPos] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [backendVivo, setBackendVivo] = useState(false);

  /* Estado da transmissão, além de "conectado ou não":
       recebeuAlguma -> o coletor já enviou ao menos uma posição
       semSinal      -> já enviou, mas parou de enviar
     Sem essa distinção o selo dizia "Ao vivo" por simplesmente existir uma
     conexão aberta, mesmo com o coletor sem nunca ter iniciado a rota. */
  const [recebeuAlguma, setRecebeuAlguma] = useState(false);
  const [semSinal, setSemSinal] = useState(false);

  /* O instante da última posição vive numa ref, e não em estado, porque quem
     o consulta é o temporizador abaixo — que precisa do valor mais recente
     sem se reinscrever a cada mensagem recebida. */
  const recebidoEmRef = useRef(null);

  /* Verifica o silêncio periodicamente. É indispensável: quando o sinal cai,
     o que acontece é justamente a ausência de eventos, então nada avisaria a
     tela se ela só reagisse a mensagens. */
  useEffect(() => {
    const intervalo = setInterval(() => {
      const ultima = recebidoEmRef.current;
      setSemSinal(ultima !== null && Date.now() - ultima > SEM_SINAL_APOS_S * 1000);
    }, 5000);

    return () => clearInterval(intervalo);
  }, []);

  const destinoOficialRef = useRef(null);
  const ultimaPosicaoRotaRef = useRef(null);
  const onProgressRef  = useRef(onProgress);
  const onChegouRef    = useRef(onChegou);
  const truckPosRef    = useRef(null);
  const chegouRef      = useRef(false);
  const stompClientRef = useRef(null);

  useEffect(() => { destinoOficialRef.current = coletaCoords; }, [coletaCoords]);
  useEffect(() => { onProgressRef.current  = onProgress; },        [onProgress]);
  useEffect(() => { onChegouRef.current    = onChegou; },          [onChegou]);

  const isPendente = status === "PENDENTE" || status === "Pendente";

  const atualizarTruck = useCallback(async (novaPosicao) => {
    if (chegouRef.current) return;
    
    truckPosRef.current = novaPosicao;
    setTruckPos([...novaPosicao]);

    const destino = destinoOficialRef.current;
    if (!destino) return;

    const distAtual = haversine(novaPosicao, destino);

    if (distAtual <= ARRIVAL_M) {
      chegouRef.current = true;
      setRouteCoords([]); 
      onChegouRef.current?.();
      onProgressRef.current?.(0, 0);
      return;
    }

    // Sensibilidade alterada para 5 metros
    if (!ultimaPosicaoRotaRef.current || haversine(ultimaPosicaoRotaRef.current, novaPosicao) > 5) {
      ultimaPosicaoRotaRef.current = novaPosicao;
      setRouteCoords([]); 
      
      try {
        const resultado = await buscarRota(novaPosicao, destino);
        if (resultado) {
          setRouteCoords(resultado.coords); 
          onProgressRef.current?.(resultado.duracao, resultado.distancia);
        }
      } catch (erro) {
        console.warn("Rota indisponível:", erro);
      }
    }
  }, []);

  /* REMOVIDO DE PROPÓSITO: aqui havia um efeito que traçava a rota e calculava
     o tempo estimado a partir do ECO_LOC — um ponto fixo no código, não a
     posição do coletor. O morador via linha azul e "6 min" antes de o coletor
     sequer iniciar a rota; parecia funcionar e era ficção.

     Agora rota e tempo só existem depois da primeira posição real, calculados
     dentro de `atualizarTruck`. */

  /* Ao abrir a tela, pega onde o caminhão parou da última vez.
   *
   * Antes o mapa ficava vazio até o GPS do coletor mandar a próxima posição,
   * e como o envio depende do aparelho dele se mexer, isso podia demorar. Quem
   * recarregava a página achava que o rastreio tinha quebrado. */
  useEffect(() => {
    if (isPendente || !coletaId) return;

    let cancelado = false;

    const buscarUltimaPosicao = async () => {
      try {
        const posicao = await requisitar(rotas.posicaoDaColeta(coletaId));

        // 204 (ainda sem posição) chega aqui como null: o coletor não saiu
        if (cancelado || !posicao?.lat) return;

        setTruckPos([posicao.lat, posicao.lng]);
      } catch (erro) {
        console.error("Erro ao buscar a última posição:", erro);
      }
    };

    buscarUltimaPosicao();
    return () => { cancelado = true; };
  }, [coletaId, isPendente]);

  useEffect(() => {
    if (isPendente || !coletaId) return;

    const socket = new SockJS(WS_URL);
    const stompClient = Stomp.over(socket);
    stompClient.debug = () => {};

    /* Reconecta sozinho se a ligação cair — Wi-Fi que oscila, celular que
       troca de torre, servidor que reinicia. Sem isto o mapa congela de vez. */
    stompClient.reconnect_delay = 5000;

    /* A ligação caiu: o selo precisa parar de dizer "Ao vivo" na hora. */
    stompClient.onWebSocketClose = () => setBackendVivo(false);

    stompClient.connect({}, () => {
      stompClientRef.current = stompClient;
      setBackendVivo(true);

      stompClient.subscribe(`/topic/rastreio/${coletaId}`, (msg) => {
        const data = JSON.parse(msg.body);

        /* Registra a chegada mesmo que a posição seja descartada abaixo por
           ser muito próxima da anterior: o que importa aqui é saber que o
           coletor continua transmitindo. */
        recebidoEmRef.current = Date.now();
        setRecebeuAlguma(true);
        setSemSinal(false);

        if (data?.lat && data?.lng) {
          const novaPosicao = [data.lat, data.lng];
          // A primeira posição entra sempre; as seguintes, só se houve movimento.
          if (!truckPosRef.current || haversine(truckPosRef.current, novaPosicao) > 2) {
            atualizarTruck(novaPosicao);
          }
        }
      });
    });

    return () => {
      if (stompClientRef.current) stompClientRef.current.disconnect();
    };
  }, [coletaId, isPendente, atualizarTruck]);

  /**
   * Texto do selo sobre o mapa.
   *
   * Antes ele dizia "Ao vivo" só por existir uma conexão aberta — mesmo que o
   * coletor nunca tivesse iniciado a rota, ou tivesse perdido o sinal minutos
   * atrás. O morador ficava olhando um caminhão parado achando que era o
   * trânsito. Agora cada situação tem seu próprio texto.
   */
  const situacaoDaTransmissao = isPendente
    ? "Aguardando coletor..."
    : !backendVivo
    ? "Sem conexão"
    : !recebeuAlguma
    ? "Aguardando o coletor iniciar"
    : semSinal
    ? "Sinal perdido"
    : "🔴 Ao vivo";

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#f0f0f0]">
      <MapContainer center={coletaCoords ?? ECO_LOC} zoom={13} style={{ height: "100%", width: "100%", borderRadius: "16px" }} zoomControl scrollWheelZoom>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <AjustarCamera destino={coletaCoords} truckPos={truckPos} />
        
        {!isPendente && routeCoords.length > 1 && (
          <Polyline positions={routeCoords} color="#4a90e2" weight={5} opacity={0.82} />
        )}

        {coletaCoords && (
          <Marker position={coletaCoords} icon={coletaIcon}>
            <Popup>📦 Ponto de Coleta</Popup>
          </Marker>
        )}
        
        {!isPendente && truckPos && (
          <Marker position={truckPos} icon={truckIcon}>
            <Popup>🚛 Caminhão EcoTech</Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Selo de situação da transmissão, sobre o mapa.
          O z-index alto vence os painéis do Leaflet (que ficam em 400), e o
          pointer-events-none deixa o clique passar para o mapa embaixo. */}
      <div
        className="pointer-events-none absolute left-3 top-3 z-[1000] flex items-center gap-1.5
                   rounded-[20px] border border-eco-300 bg-white/95 px-[13px] py-[5px]
                   text-xs font-bold text-eco-700 shadow-[0_2px_10px_rgba(0,0,0,0.1)]
                   transition-[background-color,color] duration-300"
      >
        <span className="h-2 w-2 shrink-0 animate-piscar rounded-full bg-current" />
        {situacaoDaTransmissao}
      </div>
    </div>
  );
};

export default MapaRastreio;