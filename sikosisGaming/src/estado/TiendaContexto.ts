/** Define el contrato del contexto global y el hook para acceder al estado de la tienda. */
import { createContext, useContext } from "react";
import type { DatosTienda, ItemCarrito } from "../data/modelos";
import type { UsuarioDemo } from "../data/usuarios";

/** Tipo de función que actualiza una parte del estado global de la tienda. */
export type CambiarDatos = (
  cambio: (datos: DatosTienda, usuario: UsuarioDemo | null) => void,
  mensaje: string,
) => Promise<boolean>;
/** Contrato del estado y las acciones que el proveedor expone a las páginas. */
export interface EstadoTienda {
  datos: DatosTienda;
  usuario: UsuarioDemo | null;
  carrito: ItemCarrito[];
  aviso: string;
  error: boolean;
  cambiar: CambiarDatos;
  avisar: (texto: string, error?: boolean) => void;
  ingresar: (correo: string, clave: string) => Promise<UsuarioDemo | null>;
  registrar: (usuario: UsuarioDemo, repetir: string) => Promise<boolean>;
  salir: () => boolean;
  agregar: (codigo: string, cantidad?: number) => void;
  actualizarSeguridad: (
    correo: string,
    actual: string,
    nueva: string,
    repetir: string,
  ) => Promise<boolean>;
}
export const TiendaContexto = createContext<EstadoTienda | null>(null);
export function useTienda() {
  const tienda = useContext(TiendaContexto);
  if (!tienda)
    throw new Error("useTienda debe usarse dentro de TiendaProveedor.");
  return tienda;
}
