import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";

// El navbar navega; App decide qué componente se muestra en cada ruta.
export default function Navbar() {
  const { usuario, carrito, salir } = useTienda();
  const navegar = useNavigate();
  const enlaces = [
    ["Inicio", "/"],
    ["Productos", "/productos"],
    ["Nosotros", "/nosotros"],
    ["Blog", "/blog"],
    ["Contacto", "/contacto"],
  ];
  const cuenta =
    usuario?.rol === "Cliente"
      ? "/cliente"
      : usuario?.rol === "Vendedor"
        ? "/admin/productos"
        : "/admin";
  const cantidad = carrito.reduce((suma, item) => suma + item.cantidad, 0);
  return (
    <header>
      <nav className="container py-3" aria-label="Navegación principal">
        <div className="barra">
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
          <ul className="nav">
            {enlaces.map(([nombre, ruta]) => (
              <li className="nav-item" key={ruta}>
                {/* NavLink marca la sección activa y agrega aria-current automáticamente. */}
                <NavLink
                  to={ruta}
                  end={ruta === "/"}
                  className={({ isActive }) =>
                    `nav-link${isActive ? " activo" : ""}`
                  }
                >
                  {nombre}
                </NavLink>
              </li>
            ))}
          </ul>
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
