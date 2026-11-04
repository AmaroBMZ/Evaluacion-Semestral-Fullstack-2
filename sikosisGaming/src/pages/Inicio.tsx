import Hero from "../components/Hero";
import Contenedor from "../components/Contenedor";
import Tarjeta from "../components/Tarjeta";
import { useTienda } from "../estado/TiendaContexto";

// ==========================================
// PÁGINA DE INICIO (HOME)
// ==========================================
// Página principal de la tienda. Presenta el banner destacado (Hero),
// los productos destacados del catálogo y secciones informativas de bienvenida.
function Inicio() {
  const { datos, agregar } = useTienda();

  return (
    <main className="container py-4">
      {/* Banner promocional principal */}
      <Hero />

      {/* Grilla de productos destacados */}
      <section className="mb-4">
        <h2>Productos destacados</h2>
        <p>Explora nuestro catálogo de demostración y arma tu carrito.</p>
        <Contenedor clase="productos-grid">
          {datos.productos.map((producto) => (
            <Tarjeta
              key={producto.codigo}
              producto={producto}
              alAgregarCarrito={(p) => agregar(p.codigo)}
            />
          ))}
        </Contenedor>
      </section>

      {/* Sección informativa sobre la tienda */}
      <section className="panel p-4 mb-4">
        <h2>Bienvenido a Sikosis Gaming</h2>
        <p>
          Somos una tienda de demostración dedicada a videojuegos, consolas y
          accesorios. Aquí puedes conocer productos pensados para acompañar tus
          partidas y descubrir las novedades de la comunidad gamer.
        </p>
        <p className="mb-0">
          Explora el catálogo para revisar precios y disponibilidad. Los
          productos y las compras de este sitio son parte de una simulación
          académica.
        </p>
      </section>

      {/* Categorías principales ofrecidas */}
      <section className="panel p-4">
        <h2>¿Qué encontrarás?</h2>
        <div className="row g-3 mt-1">
          <div className="col-md-4">
            <h3 className="h5">Consolas</h3>
            <p>
              Opciones para disfrutar tus juegos favoritos en casa o donde
              quieras.
            </p>
          </div>
          <div className="col-md-4">
            <h3 className="h5">Accesorios</h3>
            <p>
              Periféricos y complementos para armar un espacio cómodo de juego.
            </p>
          </div>
          <div className="col-md-4">
            <h3 className="h5">Videojuegos</h3>
            <p>
              Una selección de títulos para distintos estilos y formas de jugar.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Inicio;
