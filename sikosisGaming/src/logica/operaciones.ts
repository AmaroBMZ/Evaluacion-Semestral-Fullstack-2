/** Reglas puras para carrito, pedidos, productos, usuarios y permisos locales de la interfaz. */
import type { DatosTienda, ItemCarrito, Orden } from "../data/modelos";
import type { Producto } from "../data/productos";
import type { UsuarioDemo } from "../data/usuarios";
import {
  imagenValida,
  redondear,
  validarPerfil,
  validarUsuario,
} from "./validaciones";

// Estas funciones trabajan sobre una copia; el proveedor la guarda solo si todo es válido.
export function exigirAdministrador(usuario: UsuarioDemo | null) {
  if (usuario?.rol !== "Administrador")
    throw new Error("Solo un administrador puede modificar estos datos.");
}

/** Actualiza la cantidad de un producto en el carrito y evita superar el stock. */
export function cambiarCantidad(
  datos: DatosTienda,
  cuenta: string,
  codigo: string,
  cantidad: number,
) {
  const producto = datos.productos.find((p) => p.codigo === codigo);
  if (
    !producto ||
    !Number.isInteger(cantidad) ||
    cantidad < 1 ||
    cantidad > producto.stock
  )
    throw new Error(
      "La cantidad debe ser un entero entre 1 y el stock disponible.",
    );
  const carrito = datos.carritos[cuenta] ?? [];
  const existente = carrito.find((i) => i.codigo === codigo);
  if (existente) existente.cantidad = cantidad;
  else carrito.push({ codigo, cantidad });
  datos.carritos[cuenta] = carrito;
}

/** Une el carrito de invitado con el asociado a la cuenta que inició sesión. */
export function combinarCarritos(datos: DatosTienda, correo: string) {
  const unidos: ItemCarrito[] = [];
  for (const item of [
    ...(datos.carritos[correo] ?? []),
    ...(datos.carritos.visitante ?? []),
  ]) {
    const producto = datos.productos.find((p) => p.codigo === item.codigo);
    if (!producto || producto.stock === 0) continue;
    const existente = unidos.find((i) => i.codigo === item.codigo);
    if (existente)
      existente.cantidad = Math.min(
        producto.stock,
        existente.cantidad + item.cantidad,
      );
    else
      unidos.push({
        codigo: item.codigo,
        cantidad: Math.min(producto.stock, item.cantidad),
      });
  }
  datos.carritos[correo] = unidos;
  datos.carritos.visitante = [];
}

/** Construye el pedido, calcula sus importes y descuenta el stock en el estado de trabajo. */
export function crearPedido(
  datos: DatosTienda,
  usuario: UsuarioDemo | null,
): Orden {
  if (usuario?.rol !== "Cliente")
    throw new Error("Inicia sesión como Cliente para confirmar el pedido.");
  if (Object.keys(validarPerfil(usuario)).length)
    throw new Error(
      "Completa una dirección válida en Mi perfil antes de confirmar.",
    );
  const carrito = datos.carritos[usuario.correo] ?? [];
  if (!carrito.length) throw new Error("El carrito está vacío.");
  // Primero validamos TODOS los ítems; después descontamos stock, sin pedidos parciales.
  const items = carrito.map((item) => {
    const p = datos.productos.find(
      (producto) => producto.codigo === item.codigo,
    );
    if (
      !p ||
      !Number.isInteger(item.cantidad) ||
      item.cantidad < 1 ||
      item.cantidad > p.stock
    )
      throw new Error(
        "Cambió la disponibilidad. Revisa las cantidades del carrito.",
      );
    return { ...item, nombre: p.nombre, precio: p.precio };
  });
  const { nombre, apellidos, telefono, direccion, region, comuna } = usuario;
  const orden: Orden = {
    numero: "SG-" + crypto.randomUUID(),
    fecha: new Date().toISOString(),
    cliente: usuario.correo,
    items,
    total: redondear(
      items.reduce((suma, i) => suma + redondear(i.precio * i.cantidad), 0),
    ),
    estado: "Demostración confirmada",
    entrega: { nombre, apellidos, telefono, direccion, region, comuna },
  };
  datos.ordenes.push(orden);
  datos.carritos[usuario.correo] = [];
  return orden;
}

/** Valida y crea o actualiza el producto dentro del catálogo local. */
export function guardarProducto(
  datos: DatosTienda,
  actor: UsuarioDemo | null,
  producto: Producto,
  codigoAnterior?: string,
) {
  exigirAdministrador(actor);
  if (
    codigoAnterior &&
    !datos.productos.some((p) => p.codigo === codigoAnterior)
  )
    throw new Error("El producto fue eliminado.");
  if (codigoAnterior && producto.codigo !== codigoAnterior)
    throw new Error("El código del producto no puede cambiar.");
  if (!producto.codigo.trim())
    throw new Error("El código del producto es obligatorio.");
  if (
    datos.productos.some(
      (p) =>
        p.codigo.toLowerCase() === producto.codigo.toLowerCase() &&
        p.codigo !== codigoAnterior,
    )
  )
    throw new Error("Ya existe un producto con ese código.");
  if (
    !Number.isFinite(producto.precio) ||
    producto.precio < 0 ||
    !Number.isInteger(producto.stock) ||
    producto.stock < 0 ||
    (producto.critico != null &&
      (!Number.isInteger(producto.critico) || producto.critico < 0))
  )
    throw new Error(
      "Precio no negativo; stock y stock crítico deben ser enteros no negativos.",
    );
  if (!imagenValida(producto.imagen))
    throw new Error("Usa una imagen local en imagenes/ o una URL HTTPS.");
  if (codigoAnterior)
    datos.productos = datos.productos.map((p) =>
      p.codigo === codigoAnterior ? producto : p,
    );
  else datos.productos.push(producto);
}

/** Elimina del catálogo el producto seleccionado. */
export function eliminarProducto(
  datos: DatosTienda,
  actor: UsuarioDemo | null,
  codigo: string,
) {
  exigirAdministrador(actor);
  datos.productos = datos.productos.filter((p) => p.codigo !== codigo);
  for (const cuenta of Object.keys(datos.carritos))
    datos.carritos[cuenta] = datos.carritos[cuenta].filter(
      (i) => i.codigo !== codigo,
    );
  // Las órdenes conservan su copia histórica, incluso si se elimina el producto.
}

/** Valida y crea o actualiza los datos de la cuenta. */
export function guardarUsuario(
  datos: DatosTienda,
  actor: UsuarioDemo | null,
  nuevo: UsuarioDemo,
  repetir: string,
  correoAnterior?: string,
  registro = false,
) {
  if (!registro) exigirAdministrador(actor);
  else nuevo = { ...nuevo, rol: "Cliente", activo: true };
  const errores = validarUsuario(nuevo, repetir, Boolean(correoAnterior));
  if (Object.keys(errores).length) throw new Error(Object.values(errores)[0]);
  if (
    datos.usuarios.some(
      (u) =>
        u.correo !== correoAnterior &&
        (u.correo.toLowerCase() === nuevo.correo.toLowerCase() ||
          u.run === nuevo.run),
    )
  )
    throw new Error("El RUN o correo ya pertenece a otra cuenta.");
  if (correoAnterior) {
    const anterior = datos.usuarios.find((u) => u.correo === correoAnterior);
    if (!anterior) throw new Error("La cuenta ya no existe.");
    if (nuevo.correo !== correoAnterior)
      throw new Error("El correo no puede cambiar desde administración.");
    if (
      actor?.correo === correoAnterior &&
      (!nuevo.activo || nuevo.rol !== "Administrador")
    )
      throw new Error("Conserva tu propia cuenta activa como administrador.");
    datos.usuarios = datos.usuarios.map((u) =>
      u.correo === correoAnterior
        ? { ...nuevo, clave: nuevo.clave || anterior.clave }
        : u,
    );
  } else datos.usuarios.push(nuevo);
}
