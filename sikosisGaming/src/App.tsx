/** Compone las páginas, rutas protegidas, navegación global y controles de acceso por rol. */
import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import type { Rol } from "./data/usuarios";
import { useTienda } from "./estado/TiendaContexto";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DesplazamientoRuta from "./components/DesplazamientoRuta";
import Inicio from "./pages/Inicio";
import Productos from "./pages/Productos";
import DetalleProducto from "./pages/DetalleProducto";
import Carrito from "./pages/Carrito";
import Blog from "./pages/Blog";
import Nosotros from "./pages/Nosotros";
import Contacto from "./pages/Contacto";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Cliente from "./pages/Cliente";
import Admin from "./pages/Admin";
import {
  ProductosAdmin,
  EditarProducto,
  UsuariosAdmin,
  EditarUsuario,
  OrdenesAdmin,
  MensajesAdmin,
  ResumenAdmin,
  VerUsuario,
} from "./pages/Gestion";
import "./estilos.css";

// ==========================================
// CONTROL DE ACCESO POR ROLES
// ==========================================
// Outlet monta la página hija que coincide con la URL.
// Si el usuario no ha iniciado sesión o no tiene el rol necesario, muestra mensaje de acceso restringido.
function Acceso({ roles }: { roles: Rol[] }) {
  const { usuario } = useTienda();
  if (!usuario || !roles.includes(usuario.rol))
    return (
      <main className="container py-4">
        <h1>Acceso restringido</h1>
        <p>Inicia sesión con una cuenta que tenga permiso para esta sección.</p>
        <Link to="/login">Iniciar sesión</Link>
      </main>
    );
  return <Outlet />;
}

// Redirecciona según el tipo de usuario administrativo:
// Vendedor va directo a productos, Administrador entra al resumen general.
function EntradaAdmin() {
  const { usuario } = useTienda();
  return usuario?.rol === "Vendedor" ? (
    <Navigate to="productos" replace />
  ) : (
    <ResumenAdmin />
  );
}

// ==========================================
// COMPONENTE PRINCIPAL DE LA APLICACIÓN
// ==========================================
export default function App() {
  const { aviso, error } = useTienda();
  return (
    <>
      {/* Control de scroll y foco accesible en cada cambio de ruta */}
      <DesplazamientoRuta />

      {/* Enlace accesible para lectores de pantalla */}
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>

      {/* Navbar con enlaces dinámicos generados desde rutas.ts */}
      <Navbar />

      {/* Banner de notificaciones globales */}
      {aviso && (
        <div
          className={`container aviso mt-3 ${error ? "aviso-error" : ""}`}
          role={error ? "alert" : "status"}
        >
          {aviso}
        </div>
      )}

      {/* Contenedor principal de vistas */}
      <div id="contenido" tabIndex={-1}>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Inicio />} />
          <Route path="/inicio" element={<Navigate to="/" replace />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/productos/:codigo" element={<DetalleProducto />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* Rutas protegidas para Clientes */}
          <Route element={<Acceso roles={["Cliente"]} />}>
            <Route path="/cliente" element={<Cliente />} />
          </Route>

          {/* Rutas protegidas para Administradores y Vendedores */}
          <Route element={<Acceso roles={["Administrador", "Vendedor"]} />}>
            <Route path="/admin" element={<Admin />}>
              <Route index element={<EntradaAdmin />} />
              <Route path="productos" element={<ProductosAdmin />} />
              <Route path="ordenes" element={<OrdenesAdmin />} />

              {/* Subrutas exclusivas de Administrador */}
              <Route element={<Acceso roles={["Administrador"]} />}>
                <Route path="productos/nuevo" element={<EditarProducto />} />
                <Route
                  path="productos/:codigo/editar"
                  element={<EditarProducto />}
                />
                <Route path="usuarios" element={<UsuariosAdmin />} />
                <Route path="usuarios/nuevo" element={<EditarUsuario />} />
                <Route path="usuarios/:correo" element={<VerUsuario />} />
                <Route
                  path="usuarios/:correo/editar"
                  element={<EditarUsuario />}
                />
                <Route path="mensajes" element={<MensajesAdmin />} />
              </Route>
            </Route>
          </Route>

          {/* Ruta para páginas no encontradas (404) */}
          <Route
            path="*"
            element={
              <main className="container py-4">
                <h1>Página no encontrada</h1>
                <Link to="/">Volver al inicio</Link>
              </main>
            }
          />
        </Routes>
      </div>

      {/* Pie de página con enlaces dinámicos generados desde rutas.ts */}
      <Footer />
    </>
  );
}
