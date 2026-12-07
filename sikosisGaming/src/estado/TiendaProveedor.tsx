/** Mantiene la sesión y los datos de la tienda; coordina la carga y escritura entre React y el backend. */
import { useEffect, useState, type ReactNode } from "react";
import { TiendaContexto, type CambiarDatos } from "./TiendaContexto";
import { guardarDatos, leerDatos } from "../logica/almacenamiento";
import { cambiarCantidad } from "../logica/operaciones";
import { claveValida, correoValido } from "../logica/validaciones";
import type { DatosTienda } from "../data/modelos";
import type { UsuarioDemo } from "../data/usuarios";
import { api, CLAVE_SESION, CLAVE_TOKEN } from "../api/cliente";

const mensajeError = (error: unknown) =>
  error instanceof Error ? error.message : "No se pudo completar la solicitud.";

/** Recupera sesión y datos locales o prepara un estado vacío si el navegador no ofrece almacenamiento. */
function estadoInicial() {
  try {
    return {
      datos: leerDatos(),
      correo: sessionStorage.getItem(CLAVE_SESION),
      aviso: "Conectando con el backend...",
      error: false,
    };
  } catch {
    return {
      datos: { productos: [], usuarios: [], carritos: {}, ordenes: [], mensajes: [] } as DatosTienda,
      correo: null,
      aviso: "No se pudo leer el carrito local.",
      error: true,
    };
  }
}

/** Carga productos, perfil, pedidos y mensajes desde los servicios según el usuario activo. */
async function cargarDatos(datosBase: DatosTienda, usuario: UsuarioDemo | null) {
  const datos: DatosTienda = {
    productos: await api.productos(),
    usuarios: usuario ? [usuario] : [],
    carritos: datosBase.carritos,
    ordenes: [],
    mensajes: [],
  };
  if (!usuario) return datos;
  const cargas: Promise<void>[] = [];
  if (usuario.rol === "Cliente" || usuario.rol === "Administrador" || usuario.rol === "Vendedor")
    cargas.push(api.ordenes(usuario.rol).then((ordenes) => { datos.ordenes = ordenes; }));
  if (usuario.rol === "Administrador") {
    cargas.push(api.usuarios().then((usuarios) => { datos.usuarios = usuarios; }));
    cargas.push(api.mensajes().then((mensajes) => { datos.mensajes = mensajes; }));
  }
  const resultados = await Promise.allSettled(cargas);
  const error = resultados.find((resultado) => resultado.status === "rejected");
  if (error?.status === "rejected") throw error.reason;
  return datos;
}

/** Busca en el estado local la cuenta asociada al correo indicado. */
function usuarioEn(datos: DatosTienda, correo: string | null) {
  return datos.usuarios.find((u) => u.correo === correo && u.activo) ?? null;
}

/** Compara valores serializables para detectar qué cambió antes de enviar actualizaciones. */
function iguales(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Envía al microservicio correspondiente solo los cambios de datos detectados. */
async function guardarEnBackend(antes: DatosTienda, despues: DatosTienda, actor: UsuarioDemo | null) {
  let remoto = false;
  for (const producto of despues.productos) {
    const anterior = antes.productos.find((p) => p.codigo === producto.codigo);
    if (!anterior || !iguales(anterior, producto)) {
      await api.guardarProducto(producto, anterior?.codigo);
      remoto = true;
    }
  }
  for (const producto of antes.productos) {
    if (!despues.productos.some((p) => p.codigo === producto.codigo)) {
      await api.eliminarProducto(producto.codigo);
      remoto = true;
    }
  }

  for (const usuario of despues.usuarios) {
    const anterior = antes.usuarios.find((u) => u.id === usuario.id || u.correo === usuario.correo);
    if (iguales(anterior, usuario)) continue;
    if (actor && usuario.correo === actor.correo) {
      await api.actualizarPerfil(usuario);
    } else {
      await api.guardarUsuario(usuario);
    }
    remoto = true;
  }
  for (const usuario of antes.usuarios) {
    if (!despues.usuarios.some((u) => u.id === usuario.id || u.correo === usuario.correo) && usuario.id) {
      await api.eliminarUsuario(usuario.id);
      remoto = true;
    }
  }

  for (const orden of despues.ordenes) {
    if (!antes.ordenes.some((o) => o.numero === orden.numero)) {
      await api.crearOrden(orden);
      remoto = true;
    }
  }
  for (const mensaje of despues.mensajes) {
    if (!antes.mensajes.some((m) => m.fecha === mensaje.fecha && m.correo === mensaje.correo)) {
      await api.crearMensaje(mensaje);
      remoto = true;
    }
  }
  return remoto;
}

/** Comparte el estado y las operaciones de la tienda con las páginas React. */
export default function TiendaProveedor({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState(estadoInicial);
  const usuario = usuarioEn(estado.datos, estado.correo);
  const carrito = estado.datos.carritos[usuario?.correo ?? "visitante"] ?? [];
  const avisar = (aviso: string, error = false) =>
    setEstado((anterior) => ({ ...anterior, aviso, error }));

  useEffect(() => {
    let activo = true;
    void (async () => {
      try {
        let actual: UsuarioDemo | null = null;
        if (sessionStorage.getItem(CLAVE_TOKEN)) {
          try {
            await api.renovarToken();
            actual = await api.yo();
            sessionStorage.setItem(CLAVE_SESION, actual.correo);
          } catch {
            sessionStorage.removeItem(CLAVE_TOKEN);
            sessionStorage.removeItem(CLAVE_SESION);
          }
        }
        const datos = await cargarDatos(estado.datos, actual);
        if (activo) setEstado({ datos, correo: actual?.correo ?? null, aviso: "Conectado al backend.", error: false });
      } catch (error) {
        if (activo) avisar(mensajeError(error), true);
      }
    })();
    return () => { activo = false; };
    // Solo se inicializa una vez al montar el proveedor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiar: CambiarDatos = async (cambio, mensaje) => {
    const antes = estado.datos;
    const datos = structuredClone(antes);
    const correo = sessionStorage.getItem(CLAVE_SESION);
    const actor = usuarioEn(datos, correo);
    try {
      cambio(datos, actor);
      const huboCambiosRemotos = await guardarEnBackend(antes, datos, actor);
      guardarDatos(datos);
      if (huboCambiosRemotos) {
        const usuarioActualizado = correo ? await api.yo() : null;
        const datosActualizados = await cargarDatos(datos, usuarioActualizado);
        setEstado({ datos: datosActualizados, correo, aviso: mensaje, error: false });
      } else {
        setEstado({ ...estado, datos, correo, aviso: mensaje, error: false });
      }
      return true;
    } catch (error) {
      avisar(mensajeError(error), true);
      return false;
    }
  };

  /** Valida la clave y registra al cliente en el servicio de autenticación. */
  async function registrar(nuevo: UsuarioDemo, repetir: string) {
    if (nuevo.clave !== repetir) { avisar("Las contraseñas deben coincidir.", true); return false; }
    if (!claveValida(nuevo.clave)) { avisar("Usa una contraseña de 12 a 72 caracteres.", true); return false; }
    if (!correoValido(nuevo.correo)) { avisar("Usa un correo válido.", true); return false; }
    try {
      const creado = await api.registrar(nuevo);
      const datos = await cargarDatos(estado.datos, creado);
      setEstado({ datos, correo: creado.correo, aviso: "Cuenta creada y sesión iniciada.", error: false });
      return true;
    } catch (error) { avisar(mensajeError(error), true); return false; }
  }

  /** Inicia sesión en el backend y guarda el token y perfil devueltos. */
  async function ingresar(correo: string, clave: string) {
    try {
      const cuenta = await api.iniciarSesion(correo, clave);
      const datos = await cargarDatos(estado.datos, cuenta);
      setEstado({ datos, correo: cuenta.correo, aviso: "Sesión iniciada.", error: false });
      return cuenta;
    } catch (error) {
      avisar(mensajeError(error), true);
      return null;
    }
  }

  /** Borra token y sesión local al cerrar sesión. */
  function salir() {
    sessionStorage.removeItem(CLAVE_TOKEN);
    sessionStorage.removeItem(CLAVE_SESION);
    setEstado((anterior) => ({
      ...anterior,
      correo: null,
      datos: { ...anterior.datos, usuarios: [], ordenes: [], mensajes: [] },
      aviso: "Sesión cerrada.",
      error: false,
    }));
    return true;
  }

  /** Actualiza el carrito y sincroniza la cantidad con el stock disponible. */
  function agregar(codigo: string, cantidad = 1) {
    void cambiar((datos, actor) => {
      const cuenta = actor?.correo ?? "visitante";
      const anterior = datos.carritos[cuenta]?.find((i) => i.codigo === codigo)?.cantidad ?? 0;
      cambiarCantidad(datos, cuenta, codigo, anterior + cantidad);
    }, "Producto añadido al carrito.");
  }

  /** Valida la contraseña actual y solicita al backend el cambio de credenciales. */
  async function actualizarSeguridad(correo: string, actual: string, nueva: string, repetir: string) {
    try {
      const cuenta = usuarioEn(estado.datos, sessionStorage.getItem(CLAVE_SESION));
      if (cuenta?.rol !== "Cliente") throw new Error("Inicia sesión como Cliente.");
      if (!correoValido(correo)) throw new Error("Usa un correo válido.");
      if (nueva && !claveValida(nueva)) throw new Error("La contraseña nueva debe tener 12 a 72 caracteres.");
      if (nueva !== repetir) throw new Error("Las nuevas contraseñas deben coincidir.");
      const actualizada = await api.actualizarCredenciales(correo.trim().toLowerCase(), actual, nueva);
      const datos = await cargarDatos(estado.datos, actualizada);
      setEstado({ datos, correo: actualizada.correo, aviso: "Datos de acceso actualizados.", error: false });
      return true;
    } catch (error) { avisar(mensajeError(error), true); return false; }
  }

  return (
    <TiendaContexto.Provider value={{
      ...estado, usuario, carrito, cambiar, avisar, ingresar, registrar, salir, agregar, actualizarSeguridad,
    }}>
      {children}
    </TiendaContexto.Provider>
  );
}
