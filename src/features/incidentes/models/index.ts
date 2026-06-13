export type Prioridad = "baja" | "media" | "alta";
export type EstadoIncidente = "abierto" | "en progreso" | "resuelto";

export interface Incidente {
  readonly id: number;
  titulo: string;
  descripcion: string;
  reportadoPor: string;
  prioridad: Prioridad;
  estado: EstadoIncidente;
  fechaCreacion: Date;
}

export interface ReporteResumen {
  periodo: string;
  totalIncidentes: number;
  porPrioridad: Record<Prioridad, number>;
  porEstado: Record<EstadoIncidente, number>;
  incidentes: Incidente[];
}

export interface EstadisticasGenerales {
  totalRegistrados: number;
  abiertos: number;
  enProgreso: number;
  resueltos: number;
  porPrioridad: Record<Prioridad, number>;
  tasaResolucion: string;
}
