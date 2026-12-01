/*
  Gráfico de líneas de Locro de Datos (React + D3).

  Reparto de tareas, como en el curso de Yan Holtz:
  - D3 hace las MATEMÁTICAS: escalas (dato → píxel), la forma de las líneas,
    los "ticks" de los ejes.
  - React DIBUJA: cada línea, eje y etiqueta es un elemento SVG en el JSX.

  Reglas de marca aplicadas:
  - Colores de la "despensa" (ver paleta.ts): se eligen por nombre de serie
    con `colores`, o se asignan en orden aguacate → achiote → cilantro → cebolla.
  - Con `resaltar`, solo esas series van en color y el resto queda en gris.
  - Etiquetas directas al final de cada línea, en lugar de leyenda apartada.
  - Cuadrícula muy suave; ejes y textos en tinta.
  - Título (la conclusión) arriba y "Fuente · Locro de Datos" al pie.
  - Al pasar el ratón (o con las flechas del teclado) se ven los valores.
*/
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { extent, line, max, scaleLinear, curveMonotoneX } from 'd3';
import { usarTraducciones, type Idioma } from '../../i18n/ui';
import { useAncho } from './useAncho';
import { asignarColores, type ColoresPorSerie } from './paleta';
import './graficos.css';

/** Una fila de datos: el valor de una serie en un punto del eje x (p. ej. un año). */
export interface Punto {
  serie: string;
  x: number;
  y: number;
}

interface Props {
  datos: Punto[];
  /** El título dice la conclusión del gráfico. */
  titulo: string;
  /** Qué se está midiendo y en qué unidades. */
  subtitulo?: string;
  /** De dónde salen los datos. */
  fuente: string;
  /** Cómo mostrar los valores (p. ej. v => `${v} %`). */
  formatoY?: (valor: number) => string;
  /** Orden de las series. Si no se indica, el orden en que aparecen en los datos. */
  series?: string[];
  /** Color de cada serie, elegido de la despensa. P. ej. { Quito: 'aguacate' }. */
  colores?: ColoresPorSerie;
  /** Series que van en color; las demás quedan en gris de contexto. */
  resaltar?: string[];
  alto?: number;
  idioma?: Idioma;
}

const MARGEN = { arriba: 12, derecha: 110, abajo: 30, izquierda: 44 };
const SEPARACION_ETIQUETAS = 16; // px mínimos entre etiquetas directas

const formatoNumero = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 1 });

export default function GraficoLineas({
  datos,
  titulo,
  subtitulo,
  fuente,
  formatoY = (v) => formatoNumero.format(v),
  series: ordenSeries,
  colores,
  resaltar,
  alto = 360,
  idioma = 'es',
}: Props) {
  const t = usarTraducciones(idioma);
  const contenedor = useRef<HTMLDivElement>(null);
  const ancho = useAncho(contenedor, 640);
  const [indiceActivo, setIndiceActivo] = useState<number | null>(null);

  // ── Preparar los datos ──────────────────────────────────────────────
  const nombresSeries = ordenSeries ?? [...new Set(datos.map((d) => d.serie))];
  const estilos = asignarColores(nombresSeries, colores, resaltar);
  const porSerie = nombresSeries.map((nombre) => ({
    nombre,
    ...estilos.get(nombre)!,
    puntos: datos.filter((d) => d.serie === nombre).sort((a, b) => a.x - b.x),
  }));
  // Para dibujar: primero las grises, así las destacadas quedan encima.
  const ordenDibujo = [...porSerie].sort((a, b) => Number(a.destacada) - Number(b.destacada));
  const valoresX = [...new Set(datos.map((d) => d.x))].sort((a, b) => a - b);

  // ── Escalas (D3): convierten valores de datos en píxeles ────────────
  const anchoGrafico = Math.max(ancho - MARGEN.izquierda - MARGEN.derecha, 100);
  const altoGrafico = alto - MARGEN.arriba - MARGEN.abajo;

  const [xMin, xMax] = extent(valoresX) as [number, number];
  const escalaX = scaleLinear().domain([xMin, xMax]).range([0, anchoGrafico]);
  const escalaY = scaleLinear()
    .domain([0, max(datos, (d) => d.y) ?? 1])
    .range([altoGrafico, 0])
    .nice();

  const generadorLinea = line<Punto>()
    .x((d) => escalaX(d.x))
    .y((d) => escalaY(d.y))
    .curve(curveMonotoneX);

  const ticksY = escalaY.ticks(5);
  // Menos marcas en el eje x si el gráfico es angosto (celulares).
  const ticksX = escalaX.ticks(Math.max(2, Math.floor(anchoGrafico / 80))).filter(Number.isInteger);

  // ── Etiquetas directas: al final de cada línea, sin que se encimen ──
  const etiquetas = useMemo(() => {
    const items = porSerie
      .filter((s) => s.puntos.length > 0)
      .map((s) => {
        const ultimo = s.puntos[s.puntos.length - 1];
        return { ...s, ultimo, yOriginal: escalaY(ultimo.y), yEtiqueta: escalaY(ultimo.y) };
      })
      .sort((a, b) => a.yOriginal - b.yOriginal);
    // Empujar hacia abajo las que quedan demasiado juntas.
    for (let i = 1; i < items.length; i++) {
      const minimo = items[i - 1].yEtiqueta + SEPARACION_ETIQUETAS;
      if (items[i].yEtiqueta < minimo) items[i].yEtiqueta = minimo;
    }
    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos, ancho, alto]);

  // ── Interacción: ratón, dedo o teclado ──────────────────────────────
  function alMoverPuntero(evento: PointerEvent<SVGRectElement>) {
    const caja = evento.currentTarget.getBoundingClientRect();
    const xValor = escalaX.invert(evento.clientX - caja.left);
    // El valor de x más cercano al puntero.
    let masCercano = 0;
    valoresX.forEach((v, i) => {
      if (Math.abs(v - xValor) < Math.abs(valoresX[masCercano] - xValor)) masCercano = i;
    });
    setIndiceActivo(masCercano);
  }

  function alPulsarTecla(evento: KeyboardEvent<SVGSVGElement>) {
    if (evento.key === 'ArrowRight' || evento.key === 'ArrowLeft') {
      evento.preventDefault();
      const paso = evento.key === 'ArrowRight' ? 1 : -1;
      setIndiceActivo((actual) => {
        const inicio = actual ?? (paso > 0 ? -1 : valoresX.length);
        return Math.min(Math.max(inicio + paso, 0), valoresX.length - 1);
      });
    } else if (evento.key === 'Escape') {
      setIndiceActivo(null);
    }
  }

  const xActivo = indiceActivo !== null ? valoresX[indiceActivo] : null;
  const valoresActivos =
    xActivo === null
      ? []
      : porSerie
          .map((s) => ({ ...s, punto: s.puntos.find((p) => p.x === xActivo) }))
          .filter((s) => s.punto)
          .sort((a, b) => b.punto!.y - a.punto!.y);
  const pxActivo = xActivo === null ? 0 : escalaX(xActivo);
  // El cuadro de valores se pone a la derecha de la línea vertical, o a la
  // izquierda si no cabe.
  const cuadroALaIzquierda = pxActivo > anchoGrafico * 0.6;

  return (
    <figure className="grafico">
      <figcaption>
        <p className="grafico-titulo">{titulo}</p>
        {subtitulo && <p className="grafico-subtitulo">{subtitulo}</p>}
      </figcaption>

      <div className="grafico-lienzo" ref={contenedor}>
        <svg
          width={ancho}
          height={alto}
          role="img"
          aria-label={`${titulo}. ${subtitulo ?? ''}`}
          tabIndex={0}
          onKeyDown={alPulsarTecla}
          onBlur={() => setIndiceActivo(null)}
        >
          <title>{t('grafico.ayudaTeclado')}</title>
          <g transform={`translate(${MARGEN.izquierda},${MARGEN.arriba})`}>
            {/* Cuadrícula horizontal y eje y */}
            {ticksY.map((valor) => (
              <g key={valor} transform={`translate(0,${escalaY(valor)})`}>
                <line
                  x2={anchoGrafico}
                  className={valor === 0 ? 'grafico-base' : 'grafico-rejilla'}
                />
                <text x={-8} dy="0.32em" textAnchor="end" className="grafico-tick">
                  {formatoY(valor)}
                </text>
              </g>
            ))}

            {/* Eje x: solo las etiquetas, sin líneas verticales */}
            {ticksX.map((valor) => (
              <text
                key={valor}
                x={escalaX(valor)}
                y={altoGrafico + 20}
                textAnchor="middle"
                className="grafico-tick"
              >
                {valor}
              </text>
            ))}

            {/* Líneas de datos */}
            {ordenDibujo.map((s) => (
              <path
                key={s.nombre}
                d={generadorLinea(s.puntos) ?? undefined}
                className={s.destacada ? 'grafico-linea' : 'grafico-linea grafico-linea--contexto'}
                style={{ stroke: s.color }}
              />
            ))}

            {/* Etiquetas directas al final de cada línea */}
            {etiquetas.map((s) => (
              <g key={s.nombre}>
                <circle
                  cx={escalaX(s.ultimo.x)}
                  cy={s.yOriginal}
                  r={4}
                  className="grafico-punto"
                  style={{ fill: s.color }}
                />
                <text
                  x={anchoGrafico + 10}
                  y={s.yEtiqueta}
                  dy="0.32em"
                  className={s.destacada ? 'grafico-etiqueta' : 'grafico-etiqueta grafico-etiqueta--contexto'}
                >
                  {s.nombre}
                </text>
              </g>
            ))}

            {/* Capa de interacción: línea vertical + puntos en el valor activo */}
            {xActivo !== null && (
              <g className="grafico-activo">
                <line x1={pxActivo} x2={pxActivo} y1={0} y2={altoGrafico} className="grafico-guia" />
                {valoresActivos.map((s) => (
                  <circle
                    key={s.nombre}
                    cx={pxActivo}
                    cy={escalaY(s.punto!.y)}
                    r={5}
                    className="grafico-punto"
                    style={{ fill: s.color }}
                  />
                ))}
              </g>
            )}

            {/* Rectángulo invisible que recibe el ratón (más grande que las líneas) */}
            <rect
              width={anchoGrafico}
              height={altoGrafico}
              fill="transparent"
              onPointerMove={alMoverPuntero}
              onPointerDown={alMoverPuntero}
              onPointerLeave={() => setIndiceActivo(null)}
            />
          </g>
        </svg>

        {/* Cuadro con los valores (HTML encima del SVG) */}
        {xActivo !== null && (
          <div
            className="grafico-tooltip"
            style={{
              left: MARGEN.izquierda + pxActivo,
              top: MARGEN.arriba,
              transform: cuadroALaIzquierda ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
            }}
            aria-live="polite"
          >
            <p className="grafico-tooltip-x">{xActivo}</p>
            {valoresActivos.map((s) => (
              <p key={s.nombre} className="grafico-tooltip-fila">
                <span className="grafico-muestra" style={{ background: s.color }} />
                <span>{s.nombre}</span>
                <strong>{formatoY(s.punto!.y)}</strong>
              </p>
            ))}
          </div>
        )}
      </div>

      <p className="grafico-pie">
        {t('grafico.fuente')}: {fuente} · <span className="grafico-marca">Locro de Datos</span>
      </p>

      {/* Tabla con los datos, para quien no puede o no quiere leer el gráfico */}
      <details className="grafico-datos">
        <summary>{t('grafico.verDatos')}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col"></th>
              {porSerie.map((s) => (
                <th key={s.nombre} scope="col">
                  {s.nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {valoresX.map((x) => (
              <tr key={x}>
                <th scope="row">{x}</th>
                {porSerie.map((s) => {
                  const p = s.puntos.find((d) => d.x === x);
                  return <td key={s.nombre}>{p ? formatoY(p.y) : '—'}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
