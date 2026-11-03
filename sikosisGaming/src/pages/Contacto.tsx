import Formulario, { Campo } from "../components/Formulario";
import { useTienda } from "../estado/TiendaContexto";

export default function Contacto() {
  const { cambiar } = useTienda();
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
          alEnviar={(formulario, elemento) => {
            const texto = (campo: string) =>
              String(formulario.get(campo) ?? "").trim();
            if (
              cambiar((datos) => {
                datos.mensajes.push({
                  fecha: new Date().toISOString(),
                  nombre: texto("nombre"),
                  correo: texto("correo"),
                  comentario: texto("comentario"),
                });
              }, "Mensaje guardado. El administrador puede verlo en su panel.")
            )
              elemento.reset();
          }}
        >
          <Campo name="nombre" etiqueta="Nombre" required maxLength={100} />
          <Campo
            name="correo"
            etiqueta="Correo electrónico (opcional)"
            type="email"
            maxLength={100}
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
