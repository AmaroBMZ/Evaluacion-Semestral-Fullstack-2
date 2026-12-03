// Contrato que el front obtiene desde productos-service.
export interface Producto {
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  critico?: number | null;
  imagen: string;
  descripcion: string;
}
