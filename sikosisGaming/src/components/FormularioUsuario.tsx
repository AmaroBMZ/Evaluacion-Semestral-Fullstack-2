import { useState } from "react";
import Formulario, { Campo } from "./Formulario";
import { regiones } from "../data/regiones";
import type { UsuarioDemo } from "../data/usuarios";
import { validarPerfil, validarUsuario } from "../logica/validaciones";

// ==========================================
// COMPONENTE FORMULARIO DE USUARIO
// ==========================================
// Formulario polivalente reutilizado en 3 contextos distintos:
// 1. "registro": Para que un nuevo visitante se registre como Cliente.
// 2. "admin": Para que el Administrador cree o edite cualquier usuario (con roles y estado activo).
// 3. "perfil": Para que el Cliente conectado actualice sus propios datos de contacto y entrega.
const usuarioVacio: UsuarioDemo = {
  run: "",
  nombre: "",
  apellidos: "",
  correo: "",
  clave: "",
  rol: "Cliente",
  activo: true,
  nacimiento: "",
  direccion: "",
  region: "",
  comuna: "",
  telefono: "",
};
interface Props {
  inicial?: UsuarioDemo;
  modo: "registro" | "admin" | "perfil";
  alGuardar: (usuario: UsuarioDemo, repetir: string) => boolean | Promise<boolean>;
}
// Registro, administración y perfil comparten campos y reglas, evitando versiones distintas.
export default function FormularioUsuario({ inicial, modo, alGuardar }: Props) {
  const usuario = inicial ?? usuarioVacio;
  const [region, setRegion] = useState(usuario.region);
  const [comuna, setComuna] = useState(usuario.comuna);
  const perfil = modo === "perfil";
  function leer(datos: FormData): UsuarioDemo {
    const texto = (campo: string) => String(datos.get(campo) ?? "").trim();
    return {
      ...usuario,
      run: perfil ? usuario.run : texto("run").toUpperCase(),
      correo: perfil ? usuario.correo : texto("correo").toLowerCase(),
      clave: perfil ? usuario.clave : String(datos.get("clave") ?? ""),
      nombre: texto("nombre"),
      apellidos: texto("apellidos"),
      telefono: texto("telefono"),
      nacimiento: texto("nacimiento"),
      direccion: texto("direccion"),
      region: texto("region"),
      comuna: texto("comuna"),
      rol:
        modo === "admin" ? (texto("rol") as UsuarioDemo["rol"]) : usuario.rol,
      activo: modo === "admin" ? texto("activo") === "Activo" : usuario.activo,
    };
  }
  return (
    <Formulario
      validar={(datos) =>
        perfil
          ? validarPerfil(leer(datos))
          : validarUsuario(
              leer(datos),
              String(datos.get("repetir") ?? ""),
              Boolean(inicial),
            )
      }
      alEnviar={async (datos) => {
        if (await alGuardar(leer(datos), String(datos.get("repetir") ?? ""))) {
          if (!inicial) {
            setRegion("");
            setComuna("");
          }
        }
      }}
    >
      <div className="row g-3">
        <div className="col-md-6">
          <Campo
            name="run"
            etiqueta="RUN"
            defaultValue={usuario.run}
            required
            disabled={perfil || Boolean(inicial)}
            maxLength={12}
          />
        </div>
        <div className="col-md-6">
          <Campo
            name="correo"
            etiqueta="Correo electrónico"
            type="email"
            defaultValue={usuario.correo}
            required
            disabled={perfil || Boolean(inicial)}
            maxLength={100}
            autoComplete="username"
          />
        </div>
        <div className="col-md-6">
          <Campo
            name="nombre"
            etiqueta="Nombre"
            defaultValue={usuario.nombre}
            required
            maxLength={50}
          />
        </div>
        <div className="col-md-6">
          <Campo
            name="apellidos"
            etiqueta="Apellidos"
            defaultValue={usuario.apellidos}
            required
            maxLength={50}
          />
        </div>
        <div className="col-md-6">
          <Campo
            name="telefono"
            etiqueta="Teléfono (opcional)"
            type="tel"
            defaultValue={usuario.telefono}
            maxLength={20}
          />
        </div>
        <div className="col-md-6">
          <Campo
            name="nacimiento"
            etiqueta="Fecha de nacimiento"
            type="date"
            defaultValue={usuario.nacimiento}
            required
          />
        </div>
        <div className="col-12">
          <Campo
            name="direccion"
            etiqueta="Dirección"
            defaultValue={usuario.direccion}
            required
            maxLength={150}
          />
        </div>
        <div className="col-md-6">
          <Campo
            name="region"
            etiqueta="Región"
            value={region}
            opciones={regiones.map((r) => r.nombre)}
            required
            onChange={(e) => {
              setRegion(e.target.value);
              setComuna("");
            }}
          />
        </div>
        <div className="col-md-6">
          <Campo
            name="comuna"
            etiqueta="Comuna"
            value={comuna}
            opciones={
              regiones.find((r) => r.nombre === region)?.comunas ?? []
            }
            required
            onChange={(e) => setComuna(e.target.value)}
          />
        </div>
        {modo === "admin" && (
          <>
            <div className="col-md-6">
              <Campo
                name="rol"
                etiqueta="Rol del sistema"
                defaultValue={usuario.rol}
                opciones={["Administrador", "Vendedor", "Cliente"]}
                required
              />
            </div>
            <div className="col-md-6">
              <Campo
                name="activo"
                etiqueta="Estado"
                defaultValue={usuario.activo ? "Activo" : "Bloqueado"}
                opciones={["Activo", "Bloqueado"]}
                required
              />
            </div>
          </>
        )}
        {!perfil && (
          <>
            <div className="col-md-6">
              <Campo
                name="clave"
                etiqueta={
                  inicial
                    ? "Nueva contraseña (deja en blanco para conservar)"
                    : "Contraseña"
                }
                type="password"
                required={!inicial}
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
              />
            </div>
            <div className="col-md-6">
              <Campo
                name="repetir"
                etiqueta="Repetir contraseña"
                type="password"
                required={!inicial}
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
              />
            </div>
          </>
        )}
      </div>
      <button className="btn boton-verde mt-3" type="submit">
        {modo === "registro"
          ? "Crear cuenta"
          : inicial
            ? "Guardar cambios"
            : "Crear usuario"}
      </button>
    </Formulario>
  );
}
