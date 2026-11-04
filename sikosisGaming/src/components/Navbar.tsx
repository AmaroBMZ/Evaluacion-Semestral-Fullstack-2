import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";
import { obtenerRutasNavbar } from "../rutas";

// ==========================================
// COMPONENTE NAVBAR
// ==========================================
// Genera los enlaces de navegación dinámicamente desde el archivo central de rutas (rutas.ts).
export default function Navbar() {
  const { usuario, carrito, salir } = useTienda();
  const navegar = useNavigate();

  // Enlaces de navegación calculados dinámicamente según el rol actual del usuario
  const enlaces = obtenerRutasNavbar(usuario?.rol);

  // Define la URL del botón de cuenta según el rol activo
  const cuenta =
    usuario?.rol === "Cliente"
      ? "/cliente"
      : usuario?.rol === "Vendedor"
        ? "/admin/productos"
        : "/admin";

  // Total de unidades de productos en el carrito
  const cantidad = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  return (
    <header>
      <nav className="container py-3" aria-label="Navegación principal">
        <div className="barra">
          {/* Logo y título de la tienda */}
          <Link className="marca" to="/">
            <img
              className="logo"
              src="/imagenes/SG_logo.png"
              alt=""
              width="80"
              height="62"
            />{" "}
            Sikosis Gaming
          </Link>

          {/* Lista dinámica de navegación generada con map() */}
          <ul className="nav">
            {enlaces.map((item) => (
              <li className="nav-item" key={item.ruta}>
                {/* NavLink marca la sección activa y agrega aria-current automáticamente. */}
                <NavLink
                  to={item.ruta}
                  end={item.ruta === "/"}
                  className={({ isActive }) =>
                    `nav-link${isActive ? " activo" : ""}`
                  }
                >
                  {item.nombre}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Acciones de usuario (iniciar sesión / perfil / cerrar sesión) y carrito */}
          <div className="d-flex flex-wrap gap-2 align-items-center">
            {usuario ? (
              <>
                <Link className="btn btn-outline-dark" to={cuenta}>
                  {usuario.nombre} ({usuario.rol})
                </Link>
                <button
                  className="btn btn-outline-dark"
                  type="button"
                  onClick={() => {
                    if (salir()) navegar("/");
                  }}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-dark" to="/login">
                  Ingresar
                </Link>
                <Link className="btn btn-outline-dark" to="/registro">
                  Registrarse
                </Link>
              </>
            )}
            <Link className="btn boton-verde" to="/carrito">
              Carrito ({cantidad})
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
