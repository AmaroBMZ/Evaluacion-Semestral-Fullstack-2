import { Link, useNavigate } from "react-router-dom";
import FormularioUsuario from "../components/FormularioUsuario";
import { useTienda } from "../estado/TiendaContexto";

// ==========================================
// PÁGINA DE REGISTRO DE USUARIO
// ==========================================
// Permite a nuevos usuarios crear una cuenta de demostración con rol Cliente.
// Tras completar el formulario, guarda el usuario y permite iniciar sesión.
export default function Registro() {
  const { registrar } = useTienda();
  const navegar = useNavigate();
  return (
    <main className="container py-4">
      <h1>Registro de usuario</h1>
      <p>Tu cuenta se registra en PostgreSQL. Las contraseñas se guardan cifradas.</p>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>.
      </p>
      <section className="panel p-4">
        <FormularioUsuario
          modo="registro"
          alGuardar={async (usuario, repetir) => {
            const creada = await registrar(usuario, repetir);
            if (creada) navegar("/cliente");
            return creada;
          }}
        />
      </section>
    </main>
  );
}
