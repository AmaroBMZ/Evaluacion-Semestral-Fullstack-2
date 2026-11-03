import { Link, useParams } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";
import { dinero } from "../logica/validaciones";
import Formulario, { Campo } from "../components/Formulario";
import ImagenProducto from "../components/ImagenProducto";

export default function DetalleProducto() {
  // React Router extrae :codigo de /productos/:codigo; no interpretamos el hash manualmente.
  const { codigo } = useParams();
  const { datos, usuario, agregar } = useTienda();
  const producto = datos.productos.find((p) => p.codigo === codigo);
  if (!producto)
    return (
      <main className="container py-4">
        <h1>Producto no encontrado</h1>
        <Link to="/productos">Volver al catálogo</Link>
      </main>
    );
  return (
    <main className="container py-4">
      <p className="categoria">{producto.categoria}</p>
      <h1>{producto.nombre}</h1>
      <section className="panel p-4 detalle-grid">
        <ImagenProducto
          src={producto.imagen}
          alt={producto.nombre}
          className="foto-detalle"
        />
        <div>
          <h2>Descripción</h2>
          <p>Código: {producto.codigo}</p>
          <p>{producto.descripcion}</p>
          <p className="precio mt-3">{dinero(producto.precio)}</p>
          <p>Disponibilidad: {producto.stock} unidades</p>
          {usuario && usuario.rol !== "Cliente" && (
            <p>Stock crítico: {producto.critico ?? "No definido"}</p>
          )}
          <Formulario
            key={codigo}
            alEnviar={(formulario) =>
              agregar(producto.codigo, Number(formulario.get("cantidad")))
            }
          >
            <Campo
              name="cantidad"
              etiqueta="Cantidad"
              type="number"
              min={1}
              max={producto.stock}
              step={1}
              defaultValue={1}
              required
              disabled={producto.stock === 0}
            />
            <button
              className="btn boton-verde"
              disabled={producto.stock === 0}
              type="submit"
            >
              Añadir al carrito
            </button>
          </Formulario>
        </div>
      </section>
      <p className="mt-3">
        <Link to="/productos">Volver al catálogo</Link> ·{" "}
        <Link to="/carrito">Ver carrito</Link>
      </p>
    </main>
  );
}
