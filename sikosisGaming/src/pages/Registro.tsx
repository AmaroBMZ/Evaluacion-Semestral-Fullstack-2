import { Link } from "react-router-dom";
import FormularioUsuario from "../components/FormularioUsuario";
import { useTienda } from "../estado/TiendaContexto";
import { guardarUsuario } from "../logica/operaciones";
import { crearClienteBackend } from "../logica/apiUsuarios";

// ==========================================
// PÁGINA DE REGISTRO DE USUARIO
// ==========================================
// Permite a nuevos usuarios crear una cuenta de demostración con rol Cliente.
// Tras completar el formulario, guarda el usuario y permite iniciar sesión.
export default function Registro() {
  const { cambiar, avisar } = useTienda();
  return (
    <main className="container py-4">
      <h1>Registro de usuario</h1>
      <p>
        Crea una cuenta de demostración. Usa datos ficticios y una contraseña de
        prueba.
      </p>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>.
      </p>
      <section className="panel p-4">
        <FormularioUsuario
          modo="registro"
          alGuardar={async (usuario, repetir) => {
            try {
              await crearClienteBackend(usuario);
              return cambiar(
                (datos, actor) =>
                  guardarUsuario(datos, actor, usuario, repetir, undefined, true),
                "Cuenta creada y guardada en PostgreSQL. Ahora puedes iniciar sesión.",
              );
            } catch (error) {
              avisar(error instanceof Error ? error.message : "No se pudo guardar la cuenta en PostgreSQL.", true);
              return false;
            }
          }}
        />
      </section>
    </main>
  );
}
