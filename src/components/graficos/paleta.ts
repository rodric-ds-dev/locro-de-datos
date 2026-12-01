/*
  La "despensa" de colores de los gráficos de Locro de Datos.

  En lugar de un orden fijo, cada gráfico puede elegir los colores de sus series
  por nombre, pero SOLO entre los ingredientes de esta despensa: si escribes un
  nombre que no está aquí (o un hex suelto), TypeScript te avisa. Así hay
  flexibilidad sin perder la coherencia de la marca.

  Los valores son variables CSS definidas en src/styles/global.css.
*/

export const PALETA_GRAFICOS = {
  aguacate: 'var(--aguacate)', // color principal de los datos
  achiote: 'var(--achiote)',
  cilantro: 'var(--cilantro)',
  cebolla: 'var(--cebolla)', // cebolla morada, de reserva
  // Choclo: contraste muy bajo sobre crema. Solo para rellenos amplios
  // (barras, áreas), nunca para líneas.
  choclo: 'var(--choclo)',
} as const;

/** Nombre de un color de la despensa: 'aguacate', 'achiote', etc. */
export type ColorGrafico = keyof typeof PALETA_GRAFICOS;

/** Orden que se usa para las series a las que no se les eligió color. */
export const ORDEN_POR_DEFECTO: ColorGrafico[] = ['aguacate', 'achiote', 'cilantro', 'cebolla'];

/** Gris para las series de contexto (las no resaltadas, o las que no tienen color). */
export const COLOR_CONTEXTO = 'var(--gris-contexto)';

/** Colores elegidos a mano: { 'nombre de la serie': 'ingrediente' }. */
export type ColoresPorSerie = Partial<Record<string, ColorGrafico>>;

export interface EstiloSerie {
  /** Color CSS listo para usar en stroke/fill. */
  color: string;
  /** false = serie de contexto (gris, más discreta). */
  destacada: boolean;
}

/**
 * Decide el color de cada serie.
 *
 * - Si una serie tiene color elegido en `colores`, se usa ese.
 * - Las demás toman, en orden, los colores de ORDEN_POR_DEFECTO que no se
 *   hayan usado todavía.
 * - Si se pasa `resaltar`, solo esas series van en color; el resto, en gris.
 * - Si se acaban los colores, las series sobrantes van en gris (con un aviso).
 */
export function asignarColores(
  series: string[],
  colores: ColoresPorSerie = {},
  resaltar?: string[],
): Map<string, EstiloSerie> {
  const hayResaltado = resaltar !== undefined && resaltar.length > 0;
  const usados = new Set<ColorGrafico>(Object.values(colores) as ColorGrafico[]);
  const libres = ORDEN_POR_DEFECTO.filter((c) => !usados.has(c));
  const resultado = new Map<string, EstiloSerie>();

  for (const serie of series) {
    if (hayResaltado && !resaltar.includes(serie)) {
      resultado.set(serie, { color: COLOR_CONTEXTO, destacada: false });
      continue;
    }
    const elegido = colores[serie] ?? libres.shift();
    if (elegido === undefined) {
      console.warn(`Gráfico: no quedan colores para la serie "${serie}"; va en gris.`);
      resultado.set(serie, { color: COLOR_CONTEXTO, destacada: false });
      continue;
    }
    resultado.set(serie, { color: PALETA_GRAFICOS[elegido], destacada: true });
  }
  return resultado;
}
