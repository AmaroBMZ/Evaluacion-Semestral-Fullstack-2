import { Link } from "react-router-dom";

// Los filtros del pie viajan como parámetros de búsqueda y los lee Productos.
export default function Footer() {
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
        <nav aria-label="Navegación del pie de página">
          <Link to="/productos">Ver productos</Link>
          <br />
          <Link to="/productos?categoria=Consolas">Consolas</Link>
          <br />
          <Link to="/productos?categoria=Accesorios">Accesorios</Link>
          <br />
          <Link to="/productos?categoria=Videojuegos">Videojuegos</Link>
          <br />
          <Link to="/blog">Leer el blog</Link>
          <br />
          <Link to="/carrito">Revisar carrito</Link>
        </nav>
      </div>
    </footer>
  );
}
