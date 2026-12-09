/*
  Paneles verticales de Locro de Datos (React + D3).

  Varias imágenes del MISMO lugar y el MISMO encuadre, una debajo de otra, para
  leerlas en orden al bajar por la página (p. ej. NBR antes → NBR después →
  dNBR). Cada panel lleva su etiqueta en la esquina y, si se pide:
  - `leyenda`: una barra con la escala de color debajo del panel;
  - `contorno`: el borde de la cicatriz medida (en tinta, porque estas imágenes
    ya usan achiote para lo quemado);
  - `focos`: los focos de calor detectados por satélite, como puntos.

  Reparto de tareas: D3 hace las MATEMÁTICAS (lon/lat → píxeles, ver
  mapaImagen.ts); React DIBUJA las imágenes, los contornos y los puntos.
*/
import { useMemo, useRef } from 'react';
import { geoPath } from 'd3';
import type { FeatureCollection, Point } from 'geojson';
import { formatearFechaCorta, usarTraducciones, type Idioma } from '../../i18n/ui';
import { useAncho } from './useAncho';
import { calcularEncuadre, colocarLugares, type Imagen, type Limites, type Lugar } from './mapaImagen';
import LeyendaEscala, { type Leyenda } from './LeyendaEscala';
import './graficos.css';

interface Panel {
  imagen: Imagen;
  /** Texto de la esquina, p. ej. "NBR antes". */
  etiqueta: string;
  /** Fecha de la imagen ("2024-09-12"); se añade a la etiqueta en formato corto. */
  fecha?: string;
  /** Dibujar el contorno de la cicatriz en este panel. */
  contorno?: boolean;
  /** Dibujar los focos de calor en este panel. */
  focos?: boolean;
  /** Barra de escala de color debajo de este panel. */
  leyenda?: Leyenda;
}

interface Props {
  paneles: Panel[];
  /** Límites de las imágenes (en lon/lat, EPSG:4326). Todas comparten la misma grilla. */
  limites: Limites;
  /** Parte de las imágenes que se muestra (en lon/lat). Sin él, se ven enteras. */
  encuadre?: Limites;
  /** Contorno de la cicatriz (GeoJSON en lon/lat). */
  contorno?: FeatureCollection;
  /** Focos de calor (GeoJSON de puntos en lon/lat). */
  focos?: FeatureCollection;
  /** Texto junto al punto de muestra de los focos, p. ej. "Focos de calor (VIIRS)". */
  etiquetaFocos?: string;
  /** Etiquetas de referencia (barrios, cerros…) en lon/lat; van en todos los paneles. */
  lugares?: Lugar[];
  /** Descripción de lo que muestran los paneles, para quien no puede verlos. */
  alt: string;
  titulo: string;
  subtitulo?: string;
  fuente: string;
  idioma?: Idioma;
}

export default function PanelesIndice({
  paneles,
  limites,
  encuadre = limites,
  contorno,
  focos,
  etiquetaFocos,
  lugares = [],
  alt,
  titulo,
  subtitulo,
  fuente,
  idioma = 'es',
}: Props) {
  const t = usarTraducciones(idioma);
  const contenedor = useRef<HTMLDivElement>(null);
  const ancho = useAncho(contenedor, 640);

  const { alto, colocacion, trazo, puntos, etiquetas } = useMemo(() => {
    const { alto, colocacion, proyeccion } = calcularEncuadre(limites, encuadre, ancho);
    const puntos = (focos?.features ?? []).map((f) => {
      const [lon, lat] = (f.geometry as Point).coordinates;
      return proyeccion([lon, lat]) ?? [0, 0];
    });
    return {
      alto,
      colocacion,
      trazo: contorno ? geoPath(proyeccion)(contorno) ?? '' : '',
      puntos,
      etiquetas: colocarLugares(lugares, proyeccion, ancho),
    };
  }, [limites, encuadre, contorno, focos, lugares, ancho]);

  return (
    <figure className="grafico paneles">
      <figcaption>
        <p className="grafico-titulo">{titulo}</p>
        {subtitulo && <p className="grafico-subtitulo">{subtitulo}</p>}
      </figcaption>

      <div className="paneles-lista" ref={contenedor}>
        {paneles.map((panel, i) => (
          <div className="paneles-panel" key={i}>
            <div className="grafico-lienzo mapa-lienzo" style={{ height: alto }}>
              <div className="mapa-capa">
                <img
                  src={panel.imagen.src}
                  alt={i === 0 ? alt : ''}
                  width={panel.imagen.width}
                  height={panel.imagen.height}
                  style={colocacion}
                  loading="lazy"
                />
              </div>

              {(panel.contorno || panel.focos) && (
                <svg className="mapa-contorno mapa-contorno--tinta" width={ancho} height={alto} aria-hidden="true">
                  {panel.contorno && trazo && (
                    <>
                      <path className="mapa-contorno-halo" d={trazo} />
                      <path className="mapa-contorno-linea" d={trazo} />
                    </>
                  )}
                  {panel.focos &&
                    puntos.map(([x, y], j) => <circle key={j} className="paneles-foco" cx={x} cy={y} r={4.5} />)}
                </svg>
              )}

              {etiquetas.map(({ nombre, x, y, alineacion }) => (
                <span key={nombre} className={`mapa-lugar mapa-lugar--${alineacion}`} style={{ left: x, top: y }}>
                  {nombre}
                </span>
              ))}

              <span className="mapa-etiqueta mapa-etiqueta--izquierda" aria-hidden="true">
                {panel.etiqueta}
                {panel.fecha && ` · ${formatearFechaCorta(new Date(panel.fecha), idioma)}`}
              </span>
            </div>

            {(panel.leyenda || (panel.focos && etiquetaFocos)) && (
              <div className="paneles-claves">
                {panel.leyenda && <LeyendaEscala {...panel.leyenda} />}
                {panel.focos && etiquetaFocos && (
                  <span className="paneles-clave-focos">
                    <svg width="12" height="12" aria-hidden="true">
                      <circle className="paneles-foco" cx="6" cy="6" r="4.5" />
                    </svg>
                    {etiquetaFocos}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="grafico-pie">
        {t('grafico.fuente')}: {fuente} · <span className="grafico-marca">Locro de Datos</span>
      </p>
    </figure>
  );
}
