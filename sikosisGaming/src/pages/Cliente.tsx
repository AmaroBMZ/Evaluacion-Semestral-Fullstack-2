import { Link } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";
import FormularioUsuario from "../components/FormularioUsuario";
import Formulario, { Campo } from "../components/Formulario";
import ListaOrdenes from "../components/ListaOrdenes";
import { validarPerfil } from "../logica/validaciones";
import { guardarPerfilBackend } from "../logica/apiUsuarios";

// ==========================================
// PÁGINA PERFIL DEL CLIENTE
// ==========================================
// Permite al usuario con rol Cliente revisar su historial de compras,
// actualizar sus datos personales de despacho y modificar su correo o contraseña.
export default function Cliente() {
  const { datos, usuario, cambiar, avisar, actualizarSeguridad } = useTienda();
  if (!usuario) return null;
  return (
    <main className="container py-4">
      <h1>Mi perfil y compras</h1>
      <p>
        Correo: {usuario.correo} · RUN: {usuario.run}
      </p>
      {/* Estas anclas apuntan a secciones de la misma página y conservan href. */}
      <nav className="mb-4 d-flex flex-wrap gap-3" aria-label="Mi cuenta">
        <a href="#mis-compras">Mis compras</a>
        <a href="#mis-datos">Mis datos</a>
        <a href="#seguridad-cuenta">Correo y contraseña</a>
        <Link to="/carrito">Mi carrito</Link>
      </nav>
      <section id="mis-compras" className="panel p-4 mb-4">
        <h2>Mis compras</h2>
        <ListaOrdenes
          ordenes={datos.ordenes.filter((o) => o.cliente === usuario.correo)}
        />
      </section>
      <section id="mis-datos" className="panel p-4 mb-4">
        <h2>Mis datos</h2>
        <p>Los pedidos anteriores conservan su dirección registrada.</p>
        <FormularioUsuario
          key={usuario.correo}
          inicial={usuario}
          modo="perfil"
          alGuardar={async (nuevo) => {
            try {
              await guardarPerfilBackend(nuevo);
              return cambiar((actuales, actor) => {
              if (actor?.rol !== "Cliente")
                throw new Error("Inicia sesión como Cliente.");
              const errores = validarPerfil(nuevo);
              if (Object.keys(errores).length)
                throw new Error(Object.values(errores)[0]);
              // Lista explícita: el formulario de perfil no puede modificar rol, RUN o contraseña.
              const {
                nombre,
                apellidos,
                telefono,
                nacimiento,
                direccion,
                region,
                comuna,
              } = nuevo;
              actuales.usuarios = actuales.usuarios.map((u) =>
                u.correo === actor.correo
                  ? {
                      ...u,
                      nombre,
                      apellidos,
                      telefono,
                      nacimiento,
                      direccion,
                      region,
                      comuna,
                    }
                  : u,
              );
              }, "Tus datos fueron guardados en PostgreSQL para las próximas compras.");
            } catch (error) {
              avisar(error instanceof Error ? error.message : "No se pudieron guardar tus datos.", true);
              return false;
            }
          }}
        />
      </section>
      <section id="seguridad-cuenta" className="panel p-4">
        <h2>Correo y contraseña</h2>
        <p>
          Confirma tu contraseña actual. Deja las nuevas contraseñas vacías para
          conservar la actual.
        </p>
        <Formulario
          key={usuario.correo}
          alEnviar={async (formulario, elemento) => {
            const texto = (campo: string) =>
              String(formulario.get(campo) ?? "");
            if (
              await actualizarSeguridad(
                texto("correo"),
                texto("actual"),
                texto("nueva"),
                texto("repetir"),
              )
            )
              elemento.reset();
          }}
        >
          <Campo
            name="correo"
            etiqueta="Nuevo correo electrónico"
            type="email"
            defaultValue={usuario.correo}
            required
            maxLength={100}
          />
          <Campo
            name="actual"
            etiqueta="Contraseña actual"
            type="password"
            required
            autoComplete="current-password"
          />
          <Campo
            name="nueva"
            etiqueta="Nueva contraseña (opcional)"
            type="password"
            minLength={4}
            maxLength={10}
            autoComplete="new-password"
          />
          <Campo
            name="repetir"
            etiqueta="Repetir nueva contraseña"
            type="password"
            autoComplete="new-password"
          />
          <button className="btn boton-verde" type="submit">
            Guardar correo y contraseña
          </button>
        </Formulario>
      </section>
    </main>
  );
}
