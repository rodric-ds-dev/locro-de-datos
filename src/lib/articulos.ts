/*
  Funciones para pedir artículos a la colección. Las usan la portada y las
  páginas de cada artículo, así la regla de "qué se publica" vive en un solo lugar.
*/
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Idioma } from '../i18n/ui';

/**
 * Artículos de un idioma, del más nuevo al más antiguo.
 * Los borradores solo aparecen mientras trabajas con `npm run dev`.
 */
export async function obtenerArticulos(idioma: Idioma) {
  const articulos = await getCollection(
    'articulos',
    ({ data }) => data.idioma === idioma && (import.meta.env.DEV || !data.borrador),
  );
  return articulos.sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime());
}

/**
 * La parte de la URL de un artículo: "es/mi-articulo" → "mi-articulo".
 * (El id lo genera Astro a partir de la ruta del archivo.)
 */
export function slugDe(articulo: CollectionEntry<'articulos'>): string {
  return articulo.id.replace(/^(es|en)\//, '');
}
