import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Una navegación SPA no carga otro documento: enfocamos el contenido de la nueva página.
// Las anclas mantienen su destino, incluso al llegar desde otra ruta (ej. /cliente#mis-datos).
export default function DesplazamientoRuta() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const titulo = document.querySelector("h1")?.textContent;
    document.title = titulo ? `${titulo} | Sikosis Gaming` : "Sikosis Gaming";
    const destino = document.getElementById(hash ? hash.slice(1) : "contenido");
    if (hash) destino?.scrollIntoView();
    else {
      window.scrollTo(0, 0);
      destino?.focus({ preventScroll: true });
    }
  }, [pathname, hash]);
  return null;
}
