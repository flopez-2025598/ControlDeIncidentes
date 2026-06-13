import { Incidente, Prioridad, EstadoIncidente, ReporteResumen, EstadisticasGenerales } from "../models";
import { CrearIncidenteDTO } from "../dto/CrearIncidenteDTO";
import { TRANSICIONES_VALIDAS } from "../constants";

export class GestorIncidentes {
  private incidentes: Incidente[] = [];
  private contadorId = 1;

  registrarIncidente(datos: CrearIncidenteDTO): Incidente {
    const nuevo: Incidente = {
      id: this.contadorId++,
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      reportadoPor: datos.reportadoPor,
      prioridad: datos.prioridad,
      estado: "abierto",
      fechaCreacion: new Date(),
    };
    this.incidentes.push(nuevo);
    return nuevo;
  }

  listarIncidentes(): Incidente[] {
    return [...this.incidentes].sort((a, b) => b.id - a.id);
  }

  buscarPorId(id: number): Incidente | undefined {
    return this.incidentes.find((i) => i.id === id);
  }

  cambiarEstado(id: number, nuevoEstado: EstadoIncidente): { ok: boolean; mensaje: string } {
    const incidente = this.buscarPorId(id);
    if (!incidente) return { ok: false, mensaje: `No existe el incidente #${id}.` };

    const permitidos = TRANSICIONES_VALIDAS[incidente.estado];
    if (permitidos.length === 0) {
      return { ok: false, mensaje: `El incidente #${id} ya esta resuelto y no puede cambiar de estado.` };
    }
    if (!permitidos.includes(nuevoEstado)) {
      return {
        ok: false,
        mensaje: `Transicion invalida: "${incidente.estado}" -> "${nuevoEstado}". Solo se permite: "${incidente.estado}" -> "${permitidos.join(" o ")}".`,
      };
    }
    incidente.estado = nuevoEstado;
    return { ok: true, mensaje: `Estado actualizado a: ${nuevoEstado.toUpperCase()}` };
  }

  obtenerAbiertos(): Incidente[] {
    return this.incidentes.filter((i) => i.estado === "abierto");
  }

  obtenerResueltos(): Incidente[] {
    return this.incidentes.filter((i) => i.estado === "resuelto");
  }

  generarReporteDiario(fecha: Date = new Date()): ReporteResumen {
    const lista = this.incidentes.filter((inc) => this.mismoDia(inc.fechaCreacion, fecha));
    const etiqueta = fecha.toLocaleDateString("es-GT", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return this.construirResumen(`Reporte Diario - ${etiqueta}`, lista);
  }

  generarReporteMensual(mes: number, anio: number): ReporteResumen {
    const lista = this.incidentes.filter((inc) => inc.fechaCreacion.getFullYear() === anio && inc.fechaCreacion.getMonth() === mes);
    const nombreMes = new Date(anio, mes, 1).toLocaleDateString("es-GT", { month: "long", year: "numeric" });
    return this.construirResumen(`Reporte Mensual - ${nombreMes}`, lista);
  }

  contarPorPrioridad(): Record<Prioridad, number> {
    return {
      alta: this.incidentes.filter((i) => i.prioridad === "alta").length,
      media: this.incidentes.filter((i) => i.prioridad === "media").length,
      baja: this.incidentes.filter((i) => i.prioridad === "baja").length,
    };
  }

  obtenerEstadisticas(): EstadisticasGenerales {
    const total = this.incidentes.length;
    const resueltos = this.obtenerResueltos().length;
    return {
      totalRegistrados: total,
      abiertos: this.obtenerAbiertos().length,
      enProgreso: this.incidentes.filter((i) => i.estado === "en progreso").length,
      resueltos,
      porPrioridad: this.contarPorPrioridad(),
      tasaResolucion: total > 0 ? `${((resueltos / total) * 100).toFixed(1)}%` : "0%",
    };
  }

  private mismoDia(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  private construirResumen(periodo: string, lista: Incidente[]): ReporteResumen {
    return {
      periodo,
      totalIncidentes: lista.length,
      porPrioridad: {
        alta: lista.filter((i) => i.prioridad === "alta").length,
        media: lista.filter((i) => i.prioridad === "media").length,
        baja: lista.filter((i) => i.prioridad === "baja").length,
      },
      porEstado: {
        abierto: lista.filter((i) => i.estado === "abierto").length,
        "en progreso": lista.filter((i) => i.estado === "en progreso").length,
        resuelto: lista.filter((i) => i.estado === "resuelto").length,
      },
      incidentes: lista,
    };
  }
}
