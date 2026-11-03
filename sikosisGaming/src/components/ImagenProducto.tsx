import type { ImgHTMLAttributes } from "react";
import { imagenSegura } from "../logica/validaciones";

// Normaliza rutas heredadas de main y evita un bucle cuando falla una imagen externa.
export default function ImagenProducto({
  src = "",
  alt = "",
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      {...props}
      src={imagenSegura(src)}
      alt={alt}
      onError={(evento) => {
        if (!evento.currentTarget.src.endsWith("/imagenes/SG_logo.png"))
          evento.currentTarget.src = "/imagenes/SG_logo.png";
      }}
    />
  );
}
