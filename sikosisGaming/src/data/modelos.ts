import type { Producto } from "./productos";
import type { UsuarioDemo } from "./usuarios";

export interface ItemCarrito {
  codigo: string;
  cantidad: number;
}
export type Entrega = Pick<
  UsuarioDemo,
  "nombre" | "apellidos" | "direccion" | "region" | "comuna" | "telefono"
>;
export interface Orden {
  numero: string;
  fecha: string;
  cliente: string;
  items: (ItemCarrito & { nombre: string; precio: number })[];
  total: number;
  estado: string;
  entrega?: Entrega;
}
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
