import { NavLink, Outlet } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";

// ==========================================
// PANEL DE GESTIÓN ADMINISTRATIVA
// ==========================================
// Layout del panel: Outlet monta las subpáginas (resumen, productos, órdenes, usuarios o mensajes).
// Las opciones disponibles se adaptan según el rol ("Administrador" o "Vendedor").
export default function Admin() {
  const { usuario } = useTienda();
  const admin = usuario?.rol === "Administrador";

  // Secciones accesibles según el rol administrativo
  const secciones = [
    ...(admin ? [["/admin", "Resumen"]] : []),
    ["/admin/productos", "Productos"],
    ["/admin/ordenes", "Órdenes"],
    ...(admin
      ? [
          ["/admin/usuarios", "Usuarios"],
          ["/admin/mensajes", "Mensajes"],
        ]
      : []),
  ];

  return (
    <main className="container py-4">
      <h1>Panel de gestión</h1>
      <div className="admin-grid">
        {/* Menú lateral de navegación administrativa */}
        <nav className="menu-admin" aria-label="Menú de gestión">
          {secciones.map(([ruta, titulo]) => (
            <NavLink
              key={ruta}
              to={ruta}
              end={ruta === "/admin"}
              className={({ isActive }) =>
                `btn ${isActive ? "boton-verde" : "btn-outline-dark"}`
              }
            >
              {titulo}
            </NavLink>
          ))}
        </nav>

        {/* Contenedor dinámico donde se renderiza la sección seleccionada */}
        <section id="panel-admin" className="panel p-4">
          <Outlet />
        </section>
      </div>
    </main>
  );
}
