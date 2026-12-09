/*
  Barra con la escala de color de un índice (NBR, dNBR…), para poner debajo de
  una imagen. Los colores son ingredientes de la despensa y deben coincidir con
  los que usó el análisis al colorear la imagen (están en su meta.json).
*/
export type Ingrediente = 'achiote' | 'crema' | 'aguacate' | 'cilantro' | 'cebolla' | 'choclo';

export interface Leyenda {
  min: number;
  max: number;
  /** Colores de izquierda (min) a derecha (max), p. ej. ['achiote', 'crema', 'aguacate']. */
  colores: Ingrediente[];
  /** Qué significa cada extremo, p. ej. "Sin vegetación" / "Vegetación sana". */
  etiquetaMin: string;
  etiquetaMax: string;
}

const formato = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 2 });

export default function LeyendaEscala({ min, max, colores, etiquetaMin, etiquetaMax }: Leyenda) {
  const degradado = `linear-gradient(to right, ${colores.map((c) => `var(--${c})`).join(', ')})`;
  return (
    <div className="leyenda-escala">
      <div className="leyenda-escala-barra" style={{ background: degradado }} aria-hidden="true" />
      <div className="leyenda-escala-valores">
        <span>
          {formato.format(min)} · {etiquetaMin}
        </span>
        <span>
          {etiquetaMax} · {formato.format(max)}
        </span>
      </div>
    </div>
  );
}
