import { Prioridad } from "../models";

export interface CrearIncidenteDTO {
  titulo: string;
  descripcion: string;
  reportadoPor: string;
  prioridad: Prioridad;
}
