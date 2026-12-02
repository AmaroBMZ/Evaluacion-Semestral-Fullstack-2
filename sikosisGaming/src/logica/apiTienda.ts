import type { Producto } from "../data/productos";
import type { Orden } from "../data/modelos";
import { cabecerasApi } from "./apiAuth";

async function enviar(url: string, init: RequestInit = {}) {
  const respuesta = await fetch(url, init);
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(detalle || `La API respondió HTTP ${respuesta.status}.`);
  }
  return respuesta.status === 204 || init.method === "DELETE" ? null : respuesta.json();
}

const json = (method: string, body?: unknown, requiereToken = false): RequestInit => ({
  method,
  headers: cabecerasApi(requiereToken),
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

export async function listarProductosDB(): Promise<Producto[]> {
  const rows = await enviar("http://localhost:4040/api/productos") as any[];
  return rows.map((p) => ({ codigo: String(p.id), nombre: p.nombre, categoria: p.categoria, precio: Number(p.precio), stock: Number(p.stock), critico: null, imagen: p.urlImagen?.trim() || "/imagenes/SG_logo.png", descripcion: p.descripcion ?? "" }));
}

export async function guardarProductoDB(p: Producto, codigo?: string): Promise<Producto> {
  const cuerpo = { nombre: p.nombre, categoria: p.categoria, descripcion: p.descripcion, precio: p.precio, stock: p.stock, urlImagen: p.imagen, altImagen: p.nombre };
  const row = await enviar(codigo ? `http://localhost:4040/api/productos/${encodeURIComponent(codigo)}` : "http://localhost:4040/api/productos", json(codigo ? "PUT" : "POST", cuerpo, true));
  return { codigo: String(row.id), nombre: row.nombre, categoria: row.categoria, precio: Number(row.precio), stock: Number(row.stock), critico: p.critico, imagen: row.urlImagen?.trim() || "/imagenes/SG_logo.png", descripcion: row.descripcion ?? "" };
}

export const eliminarProductoDB = (codigo: string) => enviar(`http://localhost:4040/api/productos/${encodeURIComponent(codigo)}`, { method: "DELETE", headers: cabecerasApi(true, false) });

export async function actualizarStockDB(producto: Producto, stock: number): Promise<void> {
  await guardarProductoDB({ ...producto, stock }, producto.codigo);
}

export async function guardarMensajeDB(m: { nombre: string; correo: string; comentario: string }) {
  return enviar("http://localhost:8084/api/v1/mensajes", json("POST", { nombre: m.nombre, correo: m.correo, asunto: "Consulta desde la tienda", mensaje: m.comentario }));
}

export async function guardarPedidoDB(o: Orden): Promise<string> {
  const row = await enviar("http://localhost:8083/api/v1/encomiendas", json("POST", {
    nombreCliente: `${o.entrega?.nombre ?? ""} ${o.entrega?.apellidos ?? ""}`.trim(),
    correoCliente: o.cliente,
    direccionEnvio: [o.entrega?.direccion, o.entrega?.comuna, o.entrega?.region].filter(Boolean).join(", "),
    detallePedido: o.items.map((i) => `${i.nombre} x${i.cantidad} ($${i.precio})`).join("; "),
    total: o.total,
  }, true));
  return row.codigoSeguimiento;
}
