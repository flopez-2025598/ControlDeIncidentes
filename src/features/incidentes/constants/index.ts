import { EstadoIncidente } from "../models";

export const TRANSICIONES_VALIDAS: Record<EstadoIncidente, EstadoIncidente[]> = {
  abierto: ["en progreso"],
  "en progreso": ["resuelto"],
  resuelto: [],
};
