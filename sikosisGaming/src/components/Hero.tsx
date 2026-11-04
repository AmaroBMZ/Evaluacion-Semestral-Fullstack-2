import { Link } from "react-router-dom";

// ==========================================
// COMPONENTE HERO (BANNER PRINCIPAL)
// ==========================================
// Se monta en la página de Inicio como llamada a la acción principal (Call to Action).
// Permite ir al catálogo de productos sin recargar el navegador.
export default function Hero() {
  return (
    <section className="panel p-4 mb-4">
      <div className="row align-items-center g-4">
        <div className="col-md-6">
          <p className="categoria">VIDEOJUEGOS Y ACCESORIOS</p>
          <h1>Sikosis Gaming</h1>
          <p>
            Todo comienza con una buena partida. Explora accesorios, consolas y
            videojuegos para disfrutar a tu manera.
          </p>
          <Link className="btn boton-verde" to="/productos">
            Ver productos
          </Link>
        </div>
        <div className="col-md-6">
          <img
            className="img-fluid foto-portada"
            src="/imagenes/setup.jpg"
            alt="Escritorio con monitor y accesorios para jugar"
            width={640}
            height={420}
          />
        </div>
      </div>
    </section>
  );
}
