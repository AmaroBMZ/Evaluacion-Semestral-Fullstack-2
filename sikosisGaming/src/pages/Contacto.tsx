import Formulario, { Campo } from "../components/Formulario";
import { useTienda } from "../estado/TiendaContexto";
import { guardarMensajeDB } from "../logica/apiTienda";

// ==========================================
// PÁGINA CONTACTO
// ==========================================
// Permite a los visitantes enviar mensajes o comentarios a través de un formulario controlado.
// Los mensajes quedan almacenados en el estado de la tienda y pueden ser revisados por el Administrador.
export default function Contacto() {
  const { cambiar, avisar } = useTienda();

  return (
    <main className="container py-4">
      <p className="categoria">¿PODEMOS AYUDARTE?</p>
      <h1>Contacto</h1>
      <p>
        Tu consulta se registra en esta demostración. No se envía un correo
        real.
      </p>

      <section className="panel p-4">
        <Formulario
          alEnviar={async (formulario, elemento) => {
            const texto = (campo: string) =>
              String(formulario.get(campo) ?? "").trim();

            const mensaje = { nombre: texto("nombre"), correo: texto("correo"), comentario: texto("comentario") };
            try {
              await guardarMensajeDB(mensaje);
            if (
              cambiar((datos) => {
                datos.mensajes.push({
                  fecha: new Date().toISOString(),
                  ...mensaje,
                });
              }, "Mensaje guardado en PostgreSQL.")
            ) {
              elemento.reset(); // Limpia los campos del formulario tras enviar exitosamente
            }
            } catch (error) { avisar(error instanceof Error ? error.message : "No se pudo guardar el mensaje.", true); }
          }}
        >
          <Campo name="nombre" etiqueta="Nombre" required maxLength={100} />
          <Campo
            name="correo"
            etiqueta="Correo electrónico (opcional)"
            type="email"
            maxLength={100}
            required
          />
          <Campo
            name="comentario"
            etiqueta="Comentario"
            multilinea
            required
            maxLength={500}
          />
          <button className="btn boton-verde" type="submit">
            Enviar mensaje
          </button>
        </Formulario>
      </section>
    </main>
  );
}
