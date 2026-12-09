// Content collections: aquí se define qué "colecciones" de contenido tiene el
// sitio y qué campos debe llevar cada archivo. Si a un artículo le falta un campo
// obligatorio (o tiene uno mal escrito), Astro avisa con un error al compilar.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articulos = defineCollection({
  // Lee todos los .md y .mdx dentro de src/content/articulos/ (incluidas subcarpetas).
  // Convención: src/content/articulos/es/mi-articulo.mdx y .../en/my-article.mdx
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articulos' }),

  // Los campos del "frontmatter" (el bloque entre --- al inicio de cada artículo).
  // Es una función para recibir `image`, el ayudante de Astro que comprueba que
  // la foto existe y la prepara para optimizarla.
  schema: ({ image }) => z.object({
    titulo: z.string(),
    descripcion: z.string(),
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    idioma: z.enum(['es', 'en']).default('es'),
    // Mismo valor en la versión en español y en inglés de un artículo, para
    // poder enlazarlas desde el selector de idioma.
    claveTraduccion: z.string().optional(),
    etiquetas: z.array(z.string()).default([]),
    // Foto de la tarjeta en la portada (opcional). La ruta es relativa al
    // archivo del artículo, p. ej. `portada: ./portadas/mi-articulo.jpg`.
    // Si la ruta está mal, Astro da error al compilar.
    portada: image().optional(),
    // Descripción de la foto para quien no la ve (lectores de pantalla, o si no
    // carga). Obligatoria si hay `portada`: se usa dentro del artículo.
    portadaAlt: z.string().optional(),
    // Crédito de la foto (opcional), p. ej. "Rodrigo Crespo" o "Archivo X".
    // Se muestra debajo de la foto, dentro del artículo.
    portadaCredito: z.string().optional(),
    // Los borradores se ven con `npm run dev` pero no se publican.
    borrador: z.boolean().default(false),
  }).refine((datos) => !datos.portada || datos.portadaAlt, {
    message: 'Si el artículo tiene `portada`, añade también `portadaAlt` (la descripción de la foto).',
    path: ['portadaAlt'],
  }),
});

export const collections = { articulos };
