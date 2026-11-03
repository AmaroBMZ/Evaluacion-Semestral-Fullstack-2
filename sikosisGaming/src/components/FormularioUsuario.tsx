import { useState } from "react";
import Formulario, { Campo } from "./Formulario";
import { regiones } from "../data/regiones";
import type { UsuarioDemo } from "../data/usuarios";
import { validarPerfil, validarUsuario } from "../logica/validaciones";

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
  alGuardar: (usuario: UsuarioDemo, repetir: string) => boolean;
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
      alEnviar={(datos, formulario) => {
        if (
          alGuardar(leer(datos), String(datos.get("repetir") ?? "")) &&
          !inicial
        ) {
          formulario.reset();
          setRegion("");
          setComuna("");
        }
      }}
    >
      {!perfil && (
        <>
          <Campo
            name="run"
            etiqueta="RUN (sin puntos ni guion)"
            defaultValue={usuario.run}
            required
            maxLength={9}
          />
          <Campo
            name="correo"
            etiqueta="Correo electrónico"
            type="email"
            defaultValue={usuario.correo}
            readOnly={Boolean(inicial)}
            required
            maxLength={100}
          />
        </>
      )}
      <Campo
        name="nombre"
        etiqueta="Nombre"
        defaultValue={usuario.nombre}
        required
        maxLength={50}
      />
      <Campo
        name="apellidos"
        etiqueta="Apellidos"
        defaultValue={usuario.apellidos}
        required
        maxLength={100}
      />
      <Campo
        name="telefono"
        etiqueta="Teléfono (opcional)"
        type="tel"
        defaultValue={usuario.telefono ?? ""}
        maxLength={20}
      />
      <Campo
        name="nacimiento"
        etiqueta="Fecha de nacimiento (opcional)"
        type="date"
        defaultValue={usuario.nacimiento}
      />
      <Campo
        name="direccion"
        etiqueta="Dirección"
        defaultValue={usuario.direccion}
        required
        maxLength={300}
      />
      {/* Cambiar región borra la comuna; nunca conservamos una combinación incompatible. */}
      <Campo
        name="region"
        etiqueta="Región"
        opciones={regiones.map((r) => r.nombre)}
        value={region}
        required
        onChange={(e) => {
          setRegion(e.target.value);
          setComuna("");
        }}
      />
      <Campo
        name="comuna"
        etiqueta="Comuna"
        opciones={regiones.find((r) => r.nombre === region)?.comunas ?? []}
        value={comuna}
        required
        disabled={!region}
        onChange={(e) => setComuna(e.target.value)}
      />
      {!perfil && (
        <>
          {inicial && (
            <p>Deja ambas contraseñas vacías para conservar la actual.</p>
          )}
          <Campo
            name="clave"
            etiqueta="Contraseña"
            type="password"
            required={!inicial}
            minLength={4}
            maxLength={10}
            autoComplete="new-password"
          />
          <Campo
            name="repetir"
            etiqueta="Confirmar contraseña"
            type="password"
            required={!inicial}
            autoComplete="new-password"
          />
        </>
      )}
      {modo === "admin" && (
        <>
          <Campo
            name="rol"
            etiqueta="Perfil"
            opciones={["Cliente", "Vendedor", "Administrador"]}
            defaultValue={usuario.rol}
            required
          />
          <Campo
            name="activo"
            etiqueta="Estado"
            opciones={["Activo", "Desactivado"]}
            defaultValue={usuario.activo ? "Activo" : "Desactivado"}
            required
          />
        </>
      )}
      <button className="btn boton-verde" type="submit">
        {modo === "registro" ? "Crear cuenta" : "Guardar datos"}
      </button>
    </Formulario>
  );
}
