/** Punto de entrada de las pruebas unitarias Jasmine/Karma del frontend. */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Formulario, { Campo } from "../../src/components/Formulario";
import { esRutaVisible, obtenerRutasFooter } from "../../src/rutas";
import { correoValido, claveValida, runValido } from "../../src/logica/validaciones";

afterEach(cleanup);

describe("validaciones del frontend", () => {
  it("acepta un correo bien formado y rechaza uno incompleto", () => {
    expect(correoValido("persona@example.com")).toBeTrue();
    expect(correoValido("persona@localhost")).toBeFalse();
  });

  it("aplica el rango de longitud de contraseña que usa el registro", () => {
    expect(claveValida("ClaveSegura123!")).toBeTrue();
    expect(claveValida("corta")).toBeFalse();
  });

  it("valida el dígito verificador del RUN", () => {
    expect(runValido("123456785")).toBeTrue();
    expect(runValido("123456780")).toBeFalse();
  });
});

describe("visibilidad de rutas", () => {
  it("muestra rutas públicas y restringe la cuenta al rol Cliente", () => {
    const cuenta = obtenerRutasFooter("Cliente").find((ruta) => ruta.ruta === "/cliente");
    expect(esRutaVisible({ nombre: "pública", ruta: "/", enNavbar: true, enFooter: true, rol: false })).toBeTrue();
    expect(cuenta).toBeUndefined();
    expect(esRutaVisible({ nombre: "cuenta", ruta: "/cliente", enNavbar: false, enFooter: false, rol: "Cliente" }, "Cliente")).toBeTrue();
    expect(esRutaVisible({ nombre: "cuenta", ruta: "/cliente", enNavbar: false, enFooter: false, rol: "Cliente" }, "Vendedor")).toBeFalse();
  });
});

describe("formulario y manipulación del DOM", () => {
  it("asocia la etiqueta, anuncia el error y no envía campos requeridos vacíos", () => {
    const alEnviar = jasmine.createSpy("alEnviar");
    render(
      <Formulario alEnviar={alEnviar}>
        <Campo name="correo" etiqueta="Correo electrónico" type="email" required />
        <button type="submit">Crear cuenta</button>
      </Formulario>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(screen.getByLabelText("Correo electrónico")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("Completa este campo.");
    expect(alEnviar).not.toHaveBeenCalled();
  });

  it("envía datos válidos como FormData", () => {
    const alEnviar = jasmine.createSpy("alEnviar");
    render(
      <Formulario alEnviar={alEnviar}>
        <Campo name="correo" etiqueta="Correo electrónico" type="email" required />
        <button type="submit">Crear cuenta</button>
      </Formulario>,
    );

    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "persona@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(alEnviar).toHaveBeenCalledTimes(1);
    expect(alEnviar.calls.mostRecent().args[0].get("correo")).toBe("persona@example.com");
  });
});
