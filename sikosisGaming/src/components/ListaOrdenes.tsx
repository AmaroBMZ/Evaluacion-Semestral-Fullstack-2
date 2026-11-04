import type { Orden } from "../data/modelos";
import { dinero, redondear } from "../logica/validaciones";

// ==========================================
// COMPONENTE LISTA DE ÓRDENES
// ==========================================
// Componente reutilizable tanto para el perfil del Cliente como para el panel de Gestión.
// Despliega el listado de pedidos en orden cronológico inverso (los más recientes primero),
// detallando número de orden, fecha, total, productos comprados y dirección de entrega.
export default function ListaOrdenes({ ordenes }: { ordenes: Orden[] }) {
  return ordenes.length ? (
    <>
      {ordenes
        .slice()
        .reverse()
        .map((orden) => (
          <article className="compra-cliente" key={orden.numero}>
            <h3 className="h5">Pedido {orden.numero}</h3>
            <p>
              {new Date(orden.fecha).toLocaleString("es-CL")} · {orden.cliente}
            </p>
            <p>
              Estado: <strong>{orden.estado}</strong>
            </p>
            <p>
              Total: <strong>{dinero(orden.total)}</strong>
            </p>
            <details>
              <summary>Ver detalle de la compra</summary>
              <ul className="mt-3">
                {orden.items.map((item) => (
                  <li key={item.codigo}>
                    {item.nombre}: {item.cantidad} × {dinero(item.precio)} ={" "}
                    {dinero(redondear(item.cantidad * item.precio))}
                  </li>
                ))}
              </ul>
              {orden.entrega ? (
                <>
                  <h4 className="h6">Dirección registrada</h4>
                  <p>
                    {orden.entrega.nombre} {orden.entrega.apellidos}
                    <br />
                    {orden.entrega.direccion}, {orden.entrega.comuna},{" "}
                    {orden.entrega.region}
                    <br />
                    {orden.entrega.telefono}
                  </p>
                </>
              ) : (
                <p>Este pedido antiguo no tiene dirección registrada.</p>
              )}
            </details>
          </article>
        ))}
    </>
  ) : (
    <p>Aún no hay pedidos registrados.</p>
  );
}
