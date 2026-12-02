import { Link, useNavigate } from "react-router-dom";
import { usuariosDemo } from "../data/usuarios";
import { useTienda } from "../estado/TiendaContexto";
import Formulario, { Campo } from "../components/Formulario";

// ==========================================
// PÁGINA DE INICIO DE SESIÓN (LOGIN)
// ==========================================
// Permite ingresar credenciales para autenticar usuarios en la tienda.
// Tras iniciar sesión exitosamente, redirige según el rol (Cliente a su perfil, Vendedor o Administrador al panel).
export default function Login() {
  const { ingresar } = useTienda();
  const navegar = useNavigate();
  return (
    <main className="container py-4">
      <h1>Iniciar sesión</h1>
      <section className="panel p-4">
        <Formulario
          alEnviar={async (datos) => {
            const usuario = await ingresar(
              String(datos.get("correo")),
              String(datos.get("clave")),
            );
            // useNavigate se utiliza después de una acción; los enlaces normales usan Link.
            if (usuario)
              navegar(
                usuario.rol === "Cliente"
                  ? "/cliente"
                  : usuario.rol === "Vendedor"
                    ? "/admin/productos"
                    : "/admin",
              );
          }}
        >
          <Campo
            name="correo"
            etiqueta="Correo electrónico"
            type="email"
            required
            maxLength={100}
            autoComplete="username"
          />
          <Campo
            name="clave"
            etiqueta="Contraseña"
            type="password"
            required
            minLength={4}
            maxLength={10}
            autoComplete="current-password"
          />
          <button className="btn boton-verde" type="submit">
            Ingresar
          </button>
        </Formulario>
        <hr />
        <h2 className="h5">Cuentas iniciales de demostración</h2>
        <ul>
          {usuariosDemo.map((u) => (
            <li key={u.correo}>
              <strong>{u.rol}:</strong> {u.correo} / {u.clave}
            </li>
          ))}
        </ul>
        <p className="small">
          Las credenciales se verifican en PostgreSQL. Las contraseñas se guardan como hashes.
        </p>
      </section>
      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>.
      </p>
    </main>
  );
}
