import { Link } from "react-router-dom";
import FormularioUsuario from "../components/FormularioUsuario";
import { useTienda } from "../estado/TiendaContexto";
import { guardarUsuario } from "../logica/operaciones";

export default function Registro() {
  const { cambiar } = useTienda();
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
          alGuardar={(usuario, repetir) =>
            cambiar(
              (datos, actor) =>
                guardarUsuario(datos, actor, usuario, repetir, undefined, true),
              "Cuenta creada. Ahora puedes iniciar sesión.",
            )
          }
        />
      </section>
    </main>
  );
}
