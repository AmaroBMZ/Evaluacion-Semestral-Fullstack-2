import { Link } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";
import { cambiarCantidad, crearPedido } from "../logica/operaciones";
import { dinero, redondear } from "../logica/validaciones";
import ImagenProducto from "../components/ImagenProducto";
import { actualizarStockDB, guardarPedidoDB } from "../logica/apiTienda";

// ==========================================
// PÁGINA DEL CARRITO DE COMPRAS
// ==========================================
// Permite al usuario revisar los productos agregados, modificar cantidades,
// vaciar el carrito o confirmar el pedido de demostración (exclusivo para Clientes).
export default function Carrito() {
  const { datos, usuario, carrito, cambiar, avisar } = useTienda();
  const total = redondear(
    carrito.reduce(
      (suma, item) =>
        suma +
        redondear(
          (datos.productos.find((p) => p.codigo === item.codigo)?.precio ?? 0) *
            item.cantidad,
        ),
      0,
    ),
  );
  const valido =
    carrito.length > 0 &&
    carrito.every(
      (item) =>
        item.cantidad <=
        (datos.productos.find((p) => p.codigo === item.codigo)?.stock ?? 0),
    );
  return (
    <main className="container py-4">
      <p className="categoria">TU COMPRA</p>
      <h1>Carrito</h1>
      <p>Pedido académico sin cobros ni despachos reales.</p>
      {!carrito.length ? (
        <section className="panel p-4">
          <h2>Tu carrito está vacío</h2>
          <Link className="btn boton-verde" to="/productos">
            Explorar productos
          </Link>
        </section>
      ) : (
        <div className="carrito-grid">
          <section className="panel p-4" aria-label="Productos en el carrito">
            {carrito.map((item) => {
              const producto = datos.productos.find(
                (p) => p.codigo === item.codigo,
              );
              return (
                <article className="fila-carrito" key={item.codigo}>
                  {producto && (
                    <ImagenProducto
                      src={producto.imagen}
                      alt=""
                      width={100}
                      height={80}
                    />
                  )}
                  <div>
                    <h2 className="h5">
                      {producto?.nombre ?? `Producto eliminado: ${item.codigo}`}
                    </h2>
                    {producto && (
                      <>
                        <p>
                          {dinero(producto.precio)} por unidad · Stock:{" "}
                          {producto.stock}
                        </p>
                        <label>
                          Cantidad de {producto.nombre}
                          <input
                            className="form-control cantidad"
                            type="number"
                            min={1}
                            max={producto.stock}
                            step={1}
                            value={item.cantidad}
                            onChange={(evento) => {
                              const cantidad = Number(evento.target.value);
                              cambiar(
                                (actuales, actor) =>
                                  cambiarCantidad(
                                    actuales,
                                    actor?.correo ?? "visitante",
                                    item.codigo,
                                    cantidad,
                                  ),
                                "Cantidad actualizada.",
                              );
                            }}
                          />
                        </label>
                        {item.cantidad > producto.stock && (
                          <p className="error-campo">
                            Reduce la cantidad: supera el stock disponible.
                          </p>
                        )}
                        <p>
                          Subtotal:{" "}
                          {dinero(redondear(producto.precio * item.cantidad))}
                        </p>
                      </>
                    )}
                  </div>
                  <button
                    className="btn btn-outline-danger"
                    onClick={() =>
                      cambiar((actuales, actor) => {
                        const cuenta = actor?.correo ?? "visitante";
                        actuales.carritos[cuenta] = (
                          actuales.carritos[cuenta] ?? []
                        ).filter((i) => i.codigo !== item.codigo);
                      }, "Producto retirado del carrito.")
                    }
                  >
                    Quitar
                  </button>
                </article>
              );
            })}
            <button
              className="btn btn-outline-danger mt-3"
              onClick={async () => {
                if (window.confirm("¿Quitar todos los productos del carrito?"))
                  cambiar((actuales, actor) => {
                    actuales.carritos[actor?.correo ?? "visitante"] = [];
                  }, "Carrito vacío.");
              }}
            >
              Vaciar carrito
            </button>
          </section>
          <aside className="panel p-4">
            <h2>Resumen</h2>
            <p>Unidades: {carrito.reduce((suma, i) => suma + i.cantidad, 0)}</p>
            <p className="precio">Total: {dinero(total)}</p>
            {usuario?.rol === "Cliente" ? (
              <>
                <p>
                  Dirección de entrega: {usuario.direccion}, {usuario.comuna},{" "}
                  {usuario.region}
                </p>
                <Link to="/cliente#mis-datos">Revisar mi dirección</Link>
              </>
            ) : (
              <p>
                <Link to="/login">Inicia sesión como Cliente</Link> para
                confirmar.
              </p>
            )}
            <button
              className="btn boton-verde mt-3"
              disabled={!valido || usuario?.rol !== "Cliente"}
              onClick={async () => {
                // Se vuelve a leer el almacenamiento dentro de cambiar antes de descontar stock.
                if (
                  window.confirm(
                    "¿Confirmar este pedido de demostración? Se descontará stock, sin cobros ni despachos.",
                  )
                )
                  try {
                    if (!usuario) throw new Error("Inicia sesión como Cliente.");
                    const simulacion = structuredClone(datos);
                    const pedido = crearPedido(simulacion, usuario);
                    const afectados = pedido.items.map((item) => ({
                      original: datos.productos.find((p) => p.codigo === item.codigo)!,
                      nuevoStock: simulacion.productos.find((p) => p.codigo === item.codigo)!.stock,
                    }));
                    const actualizados: typeof afectados = [];
                    try {
                      for (const cambio of afectados) {
                        await actualizarStockDB(cambio.original, cambio.nuevoStock);
                        actualizados.push(cambio);
                      }
                    const seguimiento = await guardarPedidoDB(pedido);
                    cambiar((actuales, actor) => {
                      crearPedido(actuales, actor);
                      actuales.ordenes.at(-1)!.numero = seguimiento;
                    }, "Pedido guardado en PostgreSQL. No se realizó ningún cobro.");
                    } catch (error) {
                      await Promise.allSettled(actualizados.map((cambio) => actualizarStockDB(cambio.original, cambio.original.stock)));
                      throw error;
                    }
                  } catch (error) { avisar(error instanceof Error ? error.message : "No se pudo guardar el pedido.", true); }
              }}
            >
              Confirmar pedido de prueba
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
