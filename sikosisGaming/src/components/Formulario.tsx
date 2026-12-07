/** Componentes de formulario que centralizan la validación y los mensajes de error accesibles. */
import {
  createContext,
  useContext,
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { correoValido } from "../logica/validaciones";

type Errores = Record<string, string>;
const ContextoErrores = createContext<Errores>({});
interface Props {
  children: ReactNode;
  alEnviar: (datos: FormData, formulario: HTMLFormElement) => void | Promise<unknown>;
  validar?: (datos: FormData) => Errores;
}

// Sustituye prepararFormulario/errorCampo de main: eventos React y errores declarativos.
export default function Formulario({ children, alEnviar, validar }: Props) {
  const [errores, setErrores] = useState<Errores>({});
  function revisar(formulario: HTMLFormElement) {
    const encontrados: Errores = {};
    for (const campo of Array.from(formulario.elements)) {
      if (
        !(
          campo instanceof HTMLInputElement ||
          campo instanceof HTMLSelectElement ||
          campo instanceof HTMLTextAreaElement
        ) ||
        campo.disabled ||
        !campo.name
      )
        continue;
      const valor = campo.value.trim();
      if (campo.required && !valor)
        encontrados[campo.name] = "Completa este campo.";
      else if (
        valor &&
        campo instanceof HTMLInputElement &&
        campo.type === "email" &&
        !correoValido(valor)
      )
        encontrados[campo.name] = "Usa un correo electrónico válido.";
      else if (valor && !campo.validity.valid)
        encontrados[campo.name] =
          "Revisa el formato, la longitud o el rango permitido.";
      else if (
        valor &&
        campo instanceof HTMLInputElement &&
        campo.type === "date" &&
        valor > new Date().toISOString().slice(0, 10)
      )
        encontrados[campo.name] = "La fecha no puede ser futura.";
    }
    return { ...encontrados, ...validar?.(new FormData(formulario)) };
  }
  return (
    <ContextoErrores.Provider value={errores}>
      <form
        className="formulario"
        noValidate
        onChange={(evento) => {
          const campo = evento.target;
          if (!(
            campo instanceof HTMLInputElement ||
            campo instanceof HTMLSelectElement ||
            campo instanceof HTMLTextAreaElement
          ))
            return;
          const nuevos = revisar(evento.currentTarget);
          setErrores((anteriores) => {
            const visibles: Errores = {};
            for (const nombre of new Set([
              ...Object.keys(anteriores),
              campo.name,
            ]))
              if (nuevos[nombre]) visibles[nombre] = nuevos[nombre];
            return visibles;
          });
        }}
        onSubmit={async (evento) => {
          evento.preventDefault();
          const formulario = evento.currentTarget;
          const nuevos = revisar(formulario);
          setErrores(nuevos);
          if (Object.keys(nuevos).length) {
            const campo = formulario.elements.namedItem(
              Object.keys(nuevos)[0],
            );
            if (campo instanceof HTMLElement) campo.focus();
            return;
          }
          await alEnviar(new FormData(formulario), formulario);
        }}
      >
        {children}
      </form>
    </ContextoErrores.Provider>
  );
}

interface CampoProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange"
> {
  name: string;
  etiqueta: string;
  opciones?: string[];
  multilinea?: boolean;
  onChange?: (
    evento: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => void;
}
export function Campo({
  etiqueta,
  opciones,
  multilinea,
  ...props
}: CampoProps) {
  const id = useId();
  const error = useContext(ContextoErrores)[props.name];
  const comunes = {
    id,
    name: props.name,
    required: props.required,
    disabled: props.disabled,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  return (
    <div className="mb-3">
      <label htmlFor={id}>{etiqueta}</label>
      {opciones ? (
        <select
          {...comunes}
          className="form-select"
          value={props.value}
          defaultValue={props.defaultValue}
          onChange={props.onChange}
        >
          <option value="">Selecciona una opción</option>
          {opciones.map((opcion) => (
            <option key={opcion}>{opcion}</option>
          ))}
        </select>
      ) : multilinea ? (
        <textarea
          {...comunes}
          className="form-control"
          rows={5}
          maxLength={props.maxLength}
          defaultValue={props.defaultValue}
          onChange={props.onChange}
        />
      ) : (
        <input {...props} {...comunes} className="form-control" />
      )}
      {error && (
        <small id={`${id}-error`} className="error-campo" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
