/** Tipos compartidos para carritos, pedidos, mensajes y el estado completo de la tienda. */
import type { Producto } from "./productos";
import type { UsuarioDemo } from "./usuarios";

/** Representa una línea de producto y cantidad dentro del carrito. */
export interface ItemCarrito {
  codigo: string;
  cantidad: number;
}
/** Selecciona los datos de dirección que se guardan como entrega. */
export type Entrega = Pick<
  UsuarioDemo,
  "nombre" | "apellidos" | "direccion" | "region" | "comuna" | "telefono"
>;
/** Define los campos de un pedido que usa la interfaz. */
export interface Orden {
  numero: string;
  fecha: string;
  cliente: string;
  items: (ItemCarrito & { nombre: string; precio: number })[];
  total: number;
  estado: string;
  entrega?: Entrega;
}
/** Define los datos que muestra la interfaz para un mensaje de contacto. */
export interface Mensaje {
  fecha: string;
  nombre: string;
  correo: string;
  comentario: string;
}
// Conservamos el contrato de main para leer los datos del mismo origen del navegador.
export interface DatosTienda {
  productos: Producto[];
  usuarios: UsuarioDemo[];
  carritos: Record<string, ItemCarrito[]>;
  ordenes: Orden[];
  mensajes: Mensaje[];
}
