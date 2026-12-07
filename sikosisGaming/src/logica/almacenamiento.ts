/** Lee y guarda el estado local permitido para conservar los carritos entre recargas. */
import type { DatosTienda } from "../data/modelos";

export const CLAVE_DATOS = "sikosis-carritos-v1";

export function datosIniciales(): DatosTienda {
  return structuredClone({
    productos: [],
    usuarios: [],
    carritos: {},
    ordenes: [],
    mensajes: [],
  });
}

const objeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === "object" && valor !== null && !Array.isArray(valor);
const cantidad = (valor: unknown) =>
  typeof valor === "number" && Number.isInteger(valor) && valor >= 0;
const itemValido = (item: unknown) =>
  objeto(item) &&
  typeof item.codigo === "string" &&
  cantidad(item.cantidad) &&
  Number(item.cantidad) > 0;

// Validamos antes de renderizar. Un JSON corrupto nunca se reemplaza con ejemplos automáticamente.
export function leerDatos(): DatosTienda {
  const texto = localStorage.getItem(CLAVE_DATOS);
  if (!texto) return datosIniciales();
  const d: unknown = JSON.parse(texto);
  if (!objeto(d) || !Object.values(d).every((items) => Array.isArray(items) && items.every(itemValido)))
    throw new Error("Formato de carrito incorrecto.");
  return { ...datosIniciales(), carritos: d as DatosTienda["carritos"] };
}

export function guardarDatos(datos: DatosTienda) {
  localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos.carritos));
}
