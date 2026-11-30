/*
  Hook de React que mide el ancho disponible de un contenedor y se actualiza
  cuando cambia (al girar el celular o cambiar el tamaño de la ventana).
  Así los gráficos se adaptan a cualquier pantalla.
*/
import { useEffect, useState, type RefObject } from 'react';

export function useAncho(ref: RefObject<HTMLElement | null>, anchoInicial = 640): number {
  const [ancho, setAncho] = useState(anchoInicial);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;
    const observador = new ResizeObserver(([entrada]) => {
      setAncho(Math.floor(entrada.contentRect.width));
    });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [ref]);

  return ancho;
}
