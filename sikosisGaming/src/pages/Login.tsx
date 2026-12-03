import { Link, useNavigate } from "react-router-dom";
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
            minLength={12}
            maxLength={72}
            autoComplete="current-password"
          />
          <button className="btn boton-verde" type="submit">
            Ingresar
          </button>
        </Formulario>
      </section>
      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>.
      </p>
    </main>
  );
}
