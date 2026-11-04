import { Link, useParams } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";
import { dinero } from "../logica/validaciones";
import Formulario, { Campo } from "../components/Formulario";
import ImagenProducto from "../components/ImagenProducto";

// ==========================================
// PÁGINA DETALLE DE PRODUCTO
// ==========================================
// Muestra la ficha detallada de un producto seleccionado mediante su código en la URL.
// Permite especificar la cantidad deseada y agregarlo al carrito de compras.
export default function DetalleProducto() {
  // useParams extrae el parámetro :codigo desde la ruta /productos/:codigo
  const { codigo } = useParams();
  const { datos, usuario, agregar } = useTienda();

  // Búsqueda del producto en el catálogo por su código único
  const producto = datos.productos.find((p) => p.codigo === codigo);

  // Si no existe el código solicitado, mostramos mensaje amigable y enlace de retorno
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
        {/* Imagen del producto con fallback de seguridad */}
        <ImagenProducto
          src={producto.imagen}
          alt={producto.nombre}
          className="foto-detalle"
        />

        {/* Ficha técnica y formulario de compra */}
        <div>
          <h2>Descripción</h2>
          <p>Código: {producto.codigo}</p>
          <p>{producto.descripcion}</p>
          <p className="precio mt-3">{dinero(producto.precio)}</p>
          <p>Disponibilidad: {producto.stock} unidades</p>

          {/* Información visible únicamente para personal administrativo */}
          {usuario && usuario.rol !== "Cliente" && (
            <p>Stock crítico: {producto.critico ?? "No definido"}</p>
          )}

          {/* Formulario para seleccionar cantidad y agregar al carrito */}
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

      {/* Enlaces de navegación rápida */}
      <p className="mt-3">
        <Link to="/productos">Volver al catálogo</Link> ·{" "}
        <Link to="/carrito">Ver carrito</Link>
      </p>
    </main>
  );
}
