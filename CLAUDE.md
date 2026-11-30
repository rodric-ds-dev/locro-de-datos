# Locro de Datos — reglas del proyecto

Sitio personal de Rodrigo Crespo, científico de datos en Ecuador: blog de ensayos
visuales con datos (al estilo de The Pudding) que también funciona como portafolio.
Dominio: https://locrodatos.com · Repo: github.com/rodric-ds-dev/locro-de-datos

## Regla principal: "Hecho a pulso"

El contenido del sitio es humano, no producido por IA. Las ideas, los análisis y
los textos los escribe Rodrigo; la IA ayuda con el código.

- **Claude NO escribe el contenido de los artículos ni de "Sobre mí".** Tampoco
  redacta títulos, resúmenes, conclusiones, pies de gráfico con hallazgos ni
  textos editoriales de ningún tipo.
- Donde haga falta texto, deja un marcador claro con este formato:
  `[ESCRIBE AQUÍ: qué va en este lugar]`
- Los datos de ejemplo o de relleno van marcados como tales (por ejemplo,
  "Datos de ejemplo") y nunca se presentan como reales.
- Claude sí puede escribir: código, textos de interfaz (botones, navegación, "Leer
  más", avisos de error), la documentación técnica y los comentarios del código.

## Cómo trabajamos

- Rodrigo está aprendiendo D3 con React (curso de Yan Holtz) y no tiene
  experiencia en desarrollo web: explica brevemente cada paso y cada archivo
  importante.
- Se trabaja por etapas y se confirma con él antes de pasar a la siguiente.
- Conversación en español.

## Stack

- **Astro** + integración de **React** + **MDX**. Despliegue en **GitHub Pages**
  con GitHub Actions.
- Los artículos se escriben en MDX dentro de una *content collection* de Astro y
  llevan componentes de React + D3 en medio del texto, como "islas" interactivas
  (`client:visible` por defecto).
- **i18n**: el sitio está en español (idioma por defecto, sin prefijo en la URL).
  Algunos artículos seleccionados tendrán versión en inglés bajo `/en/`. No
  escribas cadenas de interfaz sueltas en los componentes: pásalas por el sistema
  de traducciones del proyecto.
- Comandos: `npm run dev` (servidor local), `npm run build` (compila a `dist/`),
  `npm run preview` (sirve la versión compilada).
- Para dejar el servidor de desarrollo en segundo plano: `npx astro dev --background`;
  se gestiona con `astro dev stop`, `astro dev status` y `astro dev logs`.
- Documentación de Astro: https://docs.astro.build. Consúltala antes de trabajar en
  [rutas](https://docs.astro.build/en/guides/routing/),
  [componentes de frameworks](https://docs.astro.build/en/guides/framework-components/),
  [content collections](https://docs.astro.build/en/guides/content-collections/),
  [estilos](https://docs.astro.build/en/guides/styling/) o
  [i18n](https://docs.astro.build/en/guides/internationalization/).

## Identidad de marca

- **Nombre:** Locro de Datos. **Firma:** "por Rodrigo Crespo" (para firmar
  artículos; no va en la cabecera del sitio).
- **Pie de página:** "© {año} rodric-ds-dev".
- **Lema:** "Historias con datos, servidas calientes."
- **Tono:** curioso, claro y cercano. Se tutea al lector (también en los textos de
  interfaz).

### Colores

| Nombre          | Hex       | Uso                                                 |
| --------------- | --------- | --------------------------------------------------- |
| Crema de queso  | `#FBF6EC` | Fondo                                               |
| Achiote         | `#E89B2E` | Marca, enlaces; **serie 1** en gráficos             |
| Aguacate        | `#5B7F3A` | Botones; **serie 2**                                |
| Cebolla morada  | `#7A3E6B` | **Serie 3**                                         |
| Ají             | `#C8372D` | SOLO acento puntual. **Nunca** como serie de gráfico |
| Tinta           | `#2B2420` | Texto, ejes                                         |

- **Orden fijo de las series en gráficos:** achiote → aguacate → cebolla morada.
- **El achiote tiene poco contraste sobre crema:** no lo uses para texto (cuerpo,
  etiquetas pequeñas, enlaces sin subrayado ni otro refuerzo). En gráficos con
  líneas finas, acompáñalo siempre de etiquetas directas.
- Usa siempre las variables CSS del proyecto en lugar de escribir los hex a mano.

### Tipografías (Google Fonts)

- **Fraunces** para títulos.
- **Inter** para el texto y los gráficos, con números tabulares
  (`font-variant-numeric: tabular-nums`) en cifras, ejes y tablas.

### Estilo de gráficos

- Fondo crema y cuadrícula muy suave.
- Anotaciones y etiquetas directas sobre los datos en lugar de leyendas apartadas.
- El título del gráfico dice la conclusión, no solo describe las variables. (El
  texto lo escribe Rodrigo: usa `[ESCRIBE AQUÍ: título-conclusión]`.)
- Al pie de cada gráfico: la fuente de los datos + "Locro de Datos".
- Colores de las series en el orden fijo de arriba; el ají queda fuera.

### Elemento "Hecho a pulso"

Componente `src/components/HechoAPulso.astro`, solo en la cabecera (debajo del
título; no va en el pie). Ciclo de 7,5 s en bucle: se dibuja un latido
(electrocardiograma) en tinta suave, la línea traza un corazón en ají que late
dos veces, desaparece en un "¡puf!" de chispas (ají y achiote) y en su lugar
aparece la frase **"Made with a heartbeat"** (Fraunces cursiva), que luego se
desvanece. Enlaza a la nota del principio en "Sobre mí" (`#hecho-a-pulso`).
Con "reducir movimiento" se muestra quieto. El nombre del principio sigue siendo
"Hecho a pulso"; la frase visible está en `src/i18n/ui.ts` (`marca.hechoAPulso`).
