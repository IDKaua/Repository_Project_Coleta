import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import ReactDOMServer from 'react-dom/server';
import 'leaflet/dist/leaflet.css';
import { IconTruck, IconBin } from "./Mapaicones";
import { CARTAO_MAPA } from "./estilos";

function LocationMarker() {
  const [position, setPosition] = useState(null);
  const map = useMap();

  useEffect(() => {
    map.locate({ setView: true, maxZoom: 14 });
    map.on('locationfound', (e) => {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    });
  }, [map]);

  return position === null ? null : (
    <Marker position={position}>
      <Popup>Sua Localização</Popup>
    </Marker>
  );
}

/* Aparência dos marcadores do mapa.
   O Leaflet cria estes elementos a partir de HTML em texto, fora do React, por
   isso as classes vêm como string. O Tailwind encontra utilitários dentro de
   strings em arquivos .jsx, então elas são geradas normalmente. */
const MARCADOR_BASE =
  "absolute flex h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 cursor-pointer " +
  "items-center justify-center rounded-full border-2 z-10 " +
  "transition-[transform,box-shadow] duration-200";

/** Cores por tipo de ativo: caminhão em rota e ponto de entrega. */
const MARCADOR_POR_TIPO = {
  coleta:
    "bg-[#dcfce7] text-[#2d6a2d] border-[#3d8c3d] shadow-[0_2px_8px_rgba(61,140,61,0.3)]",
  conteiner:
    "bg-eco-50 text-[#166534] border-[#86efac] shadow-[0_2px_8px_rgba(134,239,172,0.4)]",
};

/** Destaque aplicado ao marcador escolhido: cresce e inverte as cores. */
const MARCADOR_SELECIONADO =
  "scale-125 !bg-[#3d8c3d] !text-white !border-[#2d6a2d] z-20 " +
  "shadow-[0_4px_16px_rgba(61,140,61,0.5)]";

/**
 * Monta o ícone de um ativo no mapa.
 *
 * @param {string}  tipo       "coleta" (caminhão) ou "conteiner" (ponto de entrega).
 * @param {boolean} isSelected Indica se este é o ativo aberto no painel lateral.
 */
const getCustomIcon = (tipo, isSelected) => {
  const iconComponent = tipo === "coleta" ? <IconTruck /> : <IconBin />;
  const iconMarkup = ReactDOMServer.renderToStaticMarkup(iconComponent);

  const classes = [
    MARCADOR_BASE,
    MARCADOR_POR_TIPO[tipo] ?? MARCADOR_POR_TIPO.coleta,
    isSelected ? MARCADOR_SELECIONADO : "",
  ].join(" ");

  return L.divIcon({
    html: `<div class="${classes}">${iconMarkup}</div>`,
    className: "custom-leaflet-marker",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });
};

const MapaMundi = ({ items, selected, onSelect }) => {
  // POSIÇÃO INICIAL EM MACEIÓ
  const posInicial = [-9.6658, -35.7350];
  const zoomInicial = 13; // Zoom ideal para ver os bairros e pontos

  return (
    <div className={`${CARTAO_MAPA} flex flex-1 flex-col p-3`}>
      {/* `flex-1` faz a área do mapa crescer até preencher o cartão; a altura
          de 450px é o mínimo prático, e `min-h` evita que ela encolha demais
          quando o cartão fica curto. */}
      <div className="relative z-[1] h-[450px] min-h-[340px] w-full flex-1 overflow-hidden rounded-[10px] bg-[#b8d8cc]">
        {/* Posicionado sobre a caixa inteira (inset 0) em vez de height 100%:
            no celular a caixa fica numa coluna flex sem altura definida, e o
            100% virava 0 — o mapa existia, mas com zero pixels de altura. */}
        <MapContainer
          center={posInicial}
          zoom={zoomInicial}
          style={{ position: 'absolute', inset: 0, borderRadius: '10px' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker />
          
          {items.map(item => {
            const isSelected = selected?.id === item.id;
            return (
              <Marker
                key={item.id}
                position={[item.lat, item.lng]}
                icon={getCustomIcon(item.tipo, isSelected)}
                eventHandlers={{
                  click: () => onSelect(item),
                }}
              >
                <Popup>
                  <div style={{ textAlign: 'center', fontSize: '13px' }}>
                    <strong style={{ fontSize: '14px', color: '#1e4d1e' }}>
                      {item.label}
                    </strong><br />
                    {item.tipo === "coleta"
                      ? `Motorista: ${item.motorista}`
                      : `Ocupação: ${item.ocupacao}`}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapaMundi;