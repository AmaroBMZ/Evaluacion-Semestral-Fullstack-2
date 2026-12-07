/** Cliente HTTP del frontend: conecta autenticación y operaciones de tienda con los cuatro microservicios. */
import type { Mensaje, Orden } from "../data/modelos";
import type { Producto } from "../data/productos";
import type { UsuarioDemo } from "../data/usuarios";

const bases = {
  usuarios: import.meta.env.VITE_USUARIOS_API ?? "http://localhost:8086",
  productos: import.meta.env.VITE_PRODUCTOS_API ?? "http://localhost:8085",
  ordenes: import.meta.env.VITE_ORDENES_API ?? "http://localhost:8087",
  contacto: import.meta.env.VITE_CONTACTO_API ?? "http://localhost:8088",
};

export const CLAVE_TOKEN = "sikosis-token-v1";
export const CLAVE_SESION = "sikosis-sesion-v2";

type UsuarioApi = {
  id: number;
  run: string;
  nombre: string;
  apellidos: string;
  correo: string;
  telefono?: string;
  direccion: string;
  region: string;
  comuna: string;
  nacimiento?: string;
  activo: boolean;
  rol: string;
};
type AuthApi = { token: string; tipoToken: string; usuario: UsuarioApi };
type ProductoApi = {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number;
  stock: number;
  critico?: number | null;
  urlImagen: string;
  altImagen?: string;
};
type OrdenApi = {
  codigoSeguimiento: string;
  nombreCliente: string;
  correoCliente: string;
  direccionEnvio: string;
  detallePedido: string;
  total: number;
  estado: string;
  fechaCreacion: string;
};
type DetalleOrden = {
  items: Orden["items"];
  entrega?: Orden["entrega"];
};

/** Envía una solicitud HTTP al microservicio indicado, agrega el JWT y convierte errores HTTP en errores legibles. */
async function solicitar<T>(base: string, ruta: string, opciones: RequestInit = {}) {
  const headers = new Headers(opciones.headers);
  if (opciones.body && !headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  const token = sessionStorage.getItem(CLAVE_TOKEN);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const respuesta = await fetch(`${base}${ruta}`, { ...opciones, headers });
  if (!respuesta.ok) {
    let mensaje = `La solicitud falló (${respuesta.status}).`;
    try {
      const cuerpo = (await respuesta.json()) as { detail?: string; message?: string };
      mensaje = cuerpo.detail ?? cuerpo.message ?? mensaje;
    } catch {
      // Algunas respuestas HTTP no incluyen cuerpo JSON.
    }
    throw new Error(mensaje);
  }
  const texto = await respuesta.text();
  if (!texto.trim()) return undefined as T;
  try {
    return JSON.parse(texto) as T;
  } catch {
    throw new Error("El backend devolvió una respuesta no válida.");
  }
}

/** Convierte la respuesta del servicio de usuarios al modelo que usa la interfaz. */
export function usuarioDesdeApi(u: UsuarioApi): UsuarioDemo {
  const rol = u.rol.replace(/^ROLE_/, "");
  return {
    id: u.id,
    run: u.run,
    nombre: u.nombre,
    apellidos: u.apellidos,
    correo: u.correo,
    clave: "",
    rol: rol === "ADMIN" ? "Administrador" : rol === "VENDEDOR" ? "Vendedor" : "Cliente",
    activo: u.activo,
    nacimiento: u.nacimiento ?? "",
    direccion: u.direccion ?? "",
    region: u.region ?? "",
    comuna: u.comuna ?? "",
    telefono: u.telefono,
  };
}

/** Adapta los nombres y campos de producto de la API al modelo del catálogo. */
function productoDesdeApi(p: ProductoApi): Producto {
  return {
    codigo: p.codigo,
    nombre: p.nombre,
    categoria: p.categoria,
    precio: Number(p.precio),
    stock: p.stock,
    critico: p.critico,
    imagen: p.urlImagen,
    descripcion: p.descripcion ?? "",
  };
}

/** Convierte el detalle de un pedido recibido desde el servicio al modelo de la tienda. */
function detalleDesdeApi(detalle: string): DetalleOrden {
  try {
    return JSON.parse(detalle) as DetalleOrden;
  } catch {
    return { items: [] };
  }
}

/** Adapta una orden de la API al formato que muestran las páginas. */
function ordenDesdeApi(o: OrdenApi): Orden {
  const detalle = detalleDesdeApi(o.detallePedido);
  return {
    numero: o.codigoSeguimiento,
    fecha: o.fechaCreacion,
    cliente: o.correoCliente,
    items: detalle.items ?? [],
    total: Number(o.total),
    estado: o.estado,
    entrega: detalle.entrega,
  };
}

export const api = {
  productos: async () =>
    (await solicitar<ProductoApi[]>(bases.productos, "/api/v1/productos")).map(productoDesdeApi),
  guardarProducto: async (producto: Producto, codigoAnterior?: string) => {
    const cuerpo = JSON.stringify({
      codigo: producto.codigo,
      nombre: producto.nombre,
      categoria: producto.categoria,
      descripcion: producto.descripcion,
      precio: producto.precio,
      stock: producto.stock,
      critico: producto.critico,
      urlImagen: producto.imagen,
      altImagen: producto.nombre,
    });
    const guardado = codigoAnterior
      ? await solicitar<ProductoApi>(bases.productos, `/api/v1/productos/${encodeURIComponent(codigoAnterior)}`, { method: "PUT", body: cuerpo })
      : await solicitar<ProductoApi>(bases.productos, "/api/v1/productos", { method: "POST", body: cuerpo });
    return productoDesdeApi(guardado);
  },
  eliminarProducto: (codigo: string) =>
    solicitar<void>(bases.productos, `/api/v1/productos/${encodeURIComponent(codigo)}`, { method: "DELETE" }),
  iniciarSesion: async (correo: string, clave: string) => {
    const respuesta = await solicitar<AuthApi>(bases.usuarios, "/api/auth/login", {
      method: "POST", body: JSON.stringify({ correo, password: clave }),
    });
    sessionStorage.setItem(CLAVE_TOKEN, respuesta.token);
    sessionStorage.setItem(CLAVE_SESION, respuesta.usuario.correo);
    return usuarioDesdeApi(respuesta.usuario);
  },
  renovarToken: async () => {
    const respuesta = await solicitar<AuthApi>(bases.usuarios, "/api/auth/refresh", { method: "POST" });
    sessionStorage.setItem(CLAVE_TOKEN, respuesta.token);
    sessionStorage.setItem(CLAVE_SESION, respuesta.usuario.correo);
  },
  registrar: async (usuario: UsuarioDemo) => {
    const respuesta = await solicitar<AuthApi>(bases.usuarios, "/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        run: usuario.run, nombre: usuario.nombre, apellidos: usuario.apellidos,
        correo: usuario.correo, password: usuario.clave, telefono: usuario.telefono,
        direccion: usuario.direccion, region: usuario.region, comuna: usuario.comuna,
        nacimiento: usuario.nacimiento,
      }),
    });
    sessionStorage.setItem(CLAVE_TOKEN, respuesta.token);
    sessionStorage.setItem(CLAVE_SESION, respuesta.usuario.correo);
    return usuarioDesdeApi(respuesta.usuario);
  },
  yo: async () => usuarioDesdeApi(await solicitar<UsuarioApi>(bases.usuarios, "/api/auth/me")),
  actualizarPerfil: async (usuario: UsuarioDemo) => usuarioDesdeApi(
    await solicitar<UsuarioApi>(bases.usuarios, "/api/auth/me", {
      method: "PUT", body: JSON.stringify({
        nombre: usuario.nombre, apellidos: usuario.apellidos, telefono: usuario.telefono,
        direccion: usuario.direccion, region: usuario.region, comuna: usuario.comuna,
        nacimiento: usuario.nacimiento,
      }),
    }),
  ),
  actualizarCredenciales: async (correo: string, actual: string, nueva: string) => {
    const respuesta = await solicitar<AuthApi>(bases.usuarios, "/api/auth/credentials", {
      method: "POST", body: JSON.stringify({ correo, actual, nueva: nueva || null }),
    });
    sessionStorage.setItem(CLAVE_TOKEN, respuesta.token);
    sessionStorage.setItem(CLAVE_SESION, respuesta.usuario.correo);
    return usuarioDesdeApi(respuesta.usuario);
  },
  usuarios: async () => (await solicitar<UsuarioApi[]>(bases.usuarios, "/api/v1/usuarios")).map(usuarioDesdeApi),
  guardarUsuario: async (usuario: UsuarioDemo) => {
    const rol = usuario.rol === "Administrador" ? "ROLE_ADMIN" : usuario.rol === "Vendedor" ? "ROLE_VENDEDOR" : "ROLE_CLIENTE";
    const respuesta = await solicitar<UsuarioApi>(
      bases.usuarios,
      usuario.id ? `/api/v1/usuarios/${usuario.id}` : "/api/v1/usuarios",
      {
        method: usuario.id ? "PUT" : "POST",
        body: JSON.stringify({
          run: usuario.run, nombre: usuario.nombre, apellidos: usuario.apellidos,
          correo: usuario.correo, clave: usuario.clave || null, telefono: usuario.telefono,
          direccion: usuario.direccion, region: usuario.region, comuna: usuario.comuna,
          nacimiento: usuario.nacimiento || null, activo: usuario.activo, rol,
        }),
      },
    );
    return usuarioDesdeApi(respuesta);
  },
  eliminarUsuario: (id: number) => solicitar<void>(bases.usuarios, `/api/v1/usuarios/${id}`, { method: "DELETE" }),
  ordenes: async (rol: UsuarioDemo["rol"]) => {
    const ruta = rol === "Cliente" ? "/api/v1/encomiendas/mias" : "/api/v1/encomiendas";
    return (await solicitar<OrdenApi[]>(bases.ordenes, ruta)).map(ordenDesdeApi);
  },
  crearOrden: async (orden: Orden) => {
    const entrega = orden.entrega;
    const respuesta = await solicitar<OrdenApi>(bases.ordenes, "/api/v1/encomiendas", {
      method: "POST",
      body: JSON.stringify({
        nombreCliente: `${entrega?.nombre ?? ""} ${entrega?.apellidos ?? ""}`.trim(),
        correoCliente: orden.cliente,
        direccionEnvio: [entrega?.direccion, entrega?.comuna, entrega?.region].filter(Boolean).join(", "),
        detallePedido: JSON.stringify({ items: orden.items, entrega }),
        total: orden.total,
      }),
    });
    return ordenDesdeApi(respuesta);
  },
  mensajes: async () => (await solicitar<Array<{ nombre: string; correo: string; asunto: string; mensaje: string; fechaCreacion: string }>>(bases.contacto, "/api/v1/mensajes"))
    .map((m): Mensaje => ({ nombre: m.nombre, correo: m.correo ?? "", comentario: m.mensaje, fecha: m.fechaCreacion })),
  crearMensaje: (mensaje: Mensaje) => solicitar(bases.contacto, "/api/v1/mensajes", {
    method: "POST", body: JSON.stringify({
      nombre: mensaje.nombre, correo: mensaje.correo || null,
      asunto: "Consulta desde el sitio web", mensaje: mensaje.comentario,
    }),
  }),
};
