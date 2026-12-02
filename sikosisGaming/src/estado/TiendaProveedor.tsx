import { useEffect, useState, type ReactNode } from "react";
import { TiendaContexto, type CambiarDatos } from "./TiendaContexto";
import {
  CLAVE_DATOS,
  CLAVE_SESION,
  datosIniciales,
  guardarDatos,
  leerDatos,
} from "../logica/almacenamiento";
import { cambiarCantidad, combinarCarritos } from "../logica/operaciones";
import { claveValida, correoValido } from "../logica/validaciones";
import type { DatosTienda } from "../data/modelos";
import type { UsuarioDemo } from "../data/usuarios";
import { listarProductosDB } from "../logica/apiTienda";
import { autenticarUsuarioDB, guardarCredencialesBackend } from "../logica/apiUsuarios";
import { borrarJwt } from "../logica/apiAuth";

const mensajeError = (error: unknown) =>
  error instanceof Error ? error.message : "No se pudo completar el cambio.";
function cargar() {
  try {
    return {
      datos: leerDatos(),
      correo: sessionStorage.getItem(CLAVE_SESION),
      aviso: "",
      error: false,
    };
  } catch {
    return {
      datos: datosIniciales(),
      correo: null,
      aviso:
        "No se pudieron leer los datos o la sesión. Revisa el almacenamiento del navegador; los datos originales se conservan.",
      error: true,
    };
  }
}

// Único estado de negocio para navbar, catálogo, carrito, cuenta y administración.
// Persistimos ANTES de actualizar React, evitando anunciar éxito cuando falla el guardado.
export default function TiendaProveedor({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState(cargar);
  const usuario =
    estado.datos.usuarios.find((u) => u.correo === estado.correo && u.activo) ??
    null;
  const carrito = estado.datos.carritos[usuario?.correo ?? "visitante"] ?? [];
  const avisar = (aviso: string, error = false) =>
    setEstado((anterior) => ({ ...anterior, aviso, error }));

  useEffect(() => {
    let vigente = true;
    const sincronizar = (evento: StorageEvent) => {
      if (evento.key === CLAVE_DATOS || evento.key === null)
        setEstado(cargar());
    };
    window.addEventListener("storage", sincronizar);
    void listarProductosDB().then((productos) => {
      if (!vigente) return;
      const datos = leerDatos();
      datos.productos = productos;
      guardarDatos(datos);
      setEstado((s) => ({ ...s, datos, aviso: "Catálogo cargado desde PostgreSQL.", error: false }));
    }).catch(() => {
      if (vigente) avisar("No se pudo actualizar el catálogo desde PostgreSQL; se muestran los datos locales.", true);
    });
    return () => { vigente = false; window.removeEventListener("storage", sincronizar); };
  }, []);

  const cambiar: CambiarDatos = (cambio, mensaje) => {
    try {
      // Leemos otra vez para comprobar stock y permisos recientes antes de cada operación.
      const datos = leerDatos();
      const correo = sessionStorage.getItem(CLAVE_SESION);
      const actor =
        datos.usuarios.find((u) => u.correo === correo && u.activo) ?? null;
      cambio(datos, actor);
      guardarDatos(datos);
      setEstado({ datos, correo, aviso: mensaje, error: false });
      return true;
    } catch (error) {
      avisar(mensajeError(error), true);
      return false;
    }
  };

  // Sesión y datos usan dos almacenamientos. Si falla el segundo, revertimos la sesión.
  function guardarConSesion(datos: DatosTienda, correo: string) {
    const anterior = sessionStorage.getItem(CLAVE_SESION);
    sessionStorage.setItem(CLAVE_SESION, correo);
    try {
      guardarDatos(datos);
    } catch (error) {
      if (anterior === null) sessionStorage.removeItem(CLAVE_SESION);
      else sessionStorage.setItem(CLAVE_SESION, anterior);
      throw error;
    }
    setEstado({ datos, correo, aviso: "Sesión actualizada.", error: false });
  }

  async function ingresar(correo: string, clave: string) {
    try {
      const datos = leerDatos();
      const cuentaDB = await autenticarUsuarioDB(correo, clave);
      const cuentaLocal = datos.usuarios.find(
        (u) => u.correo.toLowerCase() === cuentaDB.correo.toLowerCase(),
      );
      if (!cuentaLocal) throw new Error("La cuenta no está disponible en el perfil local de esta tienda.");
      if (!cuentaLocal.activo) throw new Error("La cuenta está desactivada.");
      const rol: UsuarioDemo["rol"] = cuentaDB.tipo === "ADMINISTRADOR" ? "Administrador" : cuentaDB.tipo === "VENDEDOR" ? "Vendedor" : "Cliente";
      const cuenta = { ...cuentaLocal, nombre: cuentaDB.nombre.split(" ")[0] || cuentaDB.nombre, apellidos: cuentaDB.nombre.split(" ").slice(1).join(" "), telefono: cuentaDB.telefono ?? "", direccion: cuentaDB.direccion ?? cuentaLocal.direccion, rol };
      cuenta.clave = clave;
      datos.usuarios = datos.usuarios.map((u) => u.correo === cuenta.correo ? cuenta : u);
      if (cuenta.rol === "Cliente") combinarCarritos(datos, cuenta.correo);
      guardarConSesion(datos, cuenta.correo);
      return cuenta;
    } catch (error) {
      avisar(mensajeError(error), true);
      return null;
    }
  }

  function salir() {
    try {
      borrarJwt();
      sessionStorage.removeItem(CLAVE_SESION);
      setEstado((anterior) => ({
        ...anterior,
        correo: null,
        aviso: "Sesión cerrada.",
        error: false,
      }));
      return true;
    } catch {
      avisar("No se pudo cerrar la sesión en el navegador.", true);
      return false;
    }
  }

  function agregar(codigo: string, cantidad = 1) {
    cambiar((datos, actor) => {
      if (!Number.isInteger(cantidad) || cantidad < 1)
        throw new Error("Ingresa una cantidad entera positiva.");
      const cuenta = actor?.correo ?? "visitante";
      const anterior =
        datos.carritos[cuenta]?.find((i) => i.codigo === codigo)?.cantidad ?? 0;
      cambiarCantidad(datos, cuenta, codigo, anterior + cantidad);
    }, "Producto añadido al carrito.");
  }

  async function actualizarSeguridad(
    correo: string,
    actual: string,
    nueva: string,
    repetir: string,
  ): Promise<boolean> {
    try {
      const datos = leerDatos();
      const anterior = sessionStorage.getItem(CLAVE_SESION);
      const cuenta = datos.usuarios.find(
        (u) => u.correo === anterior && u.activo,
      );
      if (cuenta?.rol !== "Cliente")
        throw new Error("Inicia sesión como Cliente.");
      correo = correo.trim().toLowerCase();
      if (!correoValido(correo))
        throw new Error("Usa un correo válido de los dominios permitidos.");
      if (nueva && !claveValida(nueva))
        throw new Error(
          "La nueva contraseña debe tener entre 4 y 10 caracteres.",
        );
      if (nueva !== repetir)
        throw new Error("Las nuevas contraseñas deben coincidir.");
      if (datos.usuarios.some((u) => u !== cuenta && u.correo === correo))
        throw new Error("Ese correo pertenece a otra cuenta.");
      await guardarCredencialesBackend(correo, actual, nueva);
      if (correo !== cuenta.correo) {
        // Migramos las referencias para conservar carrito e historial al cambiar el correo.
        datos.carritos[correo] = datos.carritos[cuenta.correo] ?? [];
        delete datos.carritos[cuenta.correo];
        datos.ordenes.forEach((o) => {
          if (o.cliente === cuenta.correo) o.cliente = correo;
        });
        cuenta.correo = correo;
      }
      if (nueva) cuenta.clave = nueva;
      guardarConSesion(datos, correo);
      avisar("Correo y contraseña actualizados en PostgreSQL.");
      return true;
    } catch (error) {
      avisar(mensajeError(error), true);
      return false;
    }
  }

  return (
    <TiendaContexto.Provider
      value={{
        ...estado,
        usuario,
        carrito,
        cambiar,
        avisar,
        ingresar,
        salir,
        agregar,
        actualizarSeguridad,
      }}
    >
      {children}
    </TiendaContexto.Provider>
  );
}
