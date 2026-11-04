import { Link } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";
import { obtenerRutasFooter } from "../rutas";

// ==========================================
// COMPONENTE FOOTER (PIE DE PÁGINA)
// ==========================================
// Muestra información general de la tienda y genera sus enlaces de navegación
// dinámicamente desde el archivo central de rutas (rutas.ts).
export default function Footer() {
  const { usuario } = useTienda();

  // Enlaces de navegación calculados dinámicamente según el rol actual del usuario
  const enlacesFooter = obtenerRutasFooter(usuario?.rol);

  return (
    <footer className="mt-5 py-4">
      <div className="container row-pie">
        <div>
          <strong>Sikosis Gaming</strong>
          <p className="mb-0">
            Videojuegos y accesorios para tu próxima partida.
          </p>
          <small>© 2026 Sikosis Gaming. Proyecto Fullstack II.</small>
        </div>

        {/* Navegación del pie de página */}
        <nav aria-label="Navegación del pie de página">
          {/* Enlaces principales dinámicos desde la configuración central */}
          {enlacesFooter.map((item) => (
            <div key={item.ruta}>
              <Link to={item.ruta}>{item.nombre}</Link>
            </div>
          ))}

          {/* Accesos rápidos a categorías de la tienda */}
          <br />
          <Link to="/productos?categoria=Consolas">Consolas</Link>
          <br />
          <Link to="/productos?categoria=Accesorios">Accesorios</Link>
          <br />
          <Link to="/productos?categoria=Videojuegos">Videojuegos</Link>
        </nav>
      </div>
    </footer>
  );
}
