import { productosIniciales } from "../data/productos";
import { usuariosDemo } from "../data/usuarios";
import type { DatosTienda } from "../data/modelos";

export const CLAVE_DATOS = "sikosis-datos-v1";
export const CLAVE_SESION = "sikosis-sesion-v1";

export function datosIniciales(): DatosTienda {
  return structuredClone({
    productos: productosIniciales,
    usuarios: usuariosDemo,
    carritos: {},
    ordenes: [],
    mensajes: [],
  });
}

const objeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === "object" && valor !== null && !Array.isArray(valor);
const textos = (valor: Record<string, unknown>, campos: string[]) =>
  campos.every((campo) => typeof valor[campo] === "string");
const cantidad = (valor: unknown) =>
  typeof valor === "number" && Number.isInteger(valor) && valor >= 0;
const importe = (valor: unknown) =>
  typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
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
  if (
    !objeto(d) ||
    !Array.isArray(d.productos) ||
    !Array.isArray(d.usuarios) ||
    !Array.isArray(d.ordenes) ||
    !Array.isArray(d.mensajes) ||
    !objeto(d.carritos)
  )
    throw new Error("Formato de almacenamiento incorrecto.");
  const valido =
    d.productos.every(
      (p) =>
        objeto(p) &&
        textos(p, ["codigo", "nombre", "categoria", "descripcion", "imagen"]) &&
        importe(p.precio) &&
        cantidad(p.stock) &&
        (p.critico == null || cantidad(p.critico)),
    ) &&
    d.usuarios.every(
      (u) =>
        objeto(u) &&
        textos(u, [
          "run",
          "nombre",
          "apellidos",
          "correo",
          "clave",
          "nacimiento",
          "direccion",
          "region",
          "comuna",
        ]) &&
        ["Cliente", "Vendedor", "Administrador"].includes(String(u.rol)) &&
        typeof u.activo === "boolean",
    ) &&
    Object.values(d.carritos).every(
      (items) => Array.isArray(items) && items.every(itemValido),
    ) &&
    d.ordenes.every(
      (o) =>
        objeto(o) &&
        textos(o, ["numero", "fecha", "cliente", "estado"]) &&
        importe(o.total) &&
        Array.isArray(o.items) &&
        o.items.every(
          (i) =>
            objeto(i) &&
            itemValido(i) &&
            typeof i.nombre === "string" &&
            importe(i.precio),
        ) &&
        (o.entrega === undefined ||
          (objeto(o.entrega) &&
            textos(o.entrega, [
              "nombre",
              "apellidos",
              "direccion",
              "region",
              "comuna",
            ]))),
    ) &&
    d.mensajes.every(
      (m) =>
        objeto(m) && textos(m, ["fecha", "nombre", "correo", "comentario"]),
    );
  if (!valido)
    throw new Error("Los datos guardados no tienen el formato esperado.");
  return d as unknown as DatosTienda;
}

export function guardarDatos(datos: DatosTienda) {
  localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
}
