import { Incidente, ReporteResumen, EstadisticasGenerales } from "../models";

export class ReporteFormateador {
  private static readonly LINEA = "=".repeat(58);
  private static readonly LINEA_DELGADA = "-".repeat(58);

  static incidente(inc: Incidente): string {
    const estado = {
      abierto: "ABIERTO",
      "en progreso": "EN PROGRESO",
      resuelto: "RESUELTO",
    }[inc.estado];

    return [
      `  ID          : #${inc.id}`,
      `  Titulo      : ${inc.titulo}`,
      `  Descripcion : ${inc.descripcion}`,
      `  Reportado   : ${inc.reportadoPor}`,
      `  Prioridad   : ${inc.prioridad.toUpperCase()}`,
      `  Estado      : ${estado}`,
      `  Fecha       : ${inc.fechaCreacion.toLocaleString("es-GT")}`,
    ].join("\n");
  }

  static lista(titulo: string, lista: Incidente[]): string {
    if (lista.length === 0) {
      return `\n${this.LINEA}\n  ${titulo}\n  Sin incidentes en esta categoria.\n${this.LINEA}`;
    }
    const cuerpo = lista.map((inc) => `${this.incidente(inc)}\n  ${this.LINEA_DELGADA}`).join("\n");
    return `\n${this.LINEA}\n  ${titulo} (${lista.length} registro/s)\n${this.LINEA}\n${cuerpo}`;
  }

  static reporte(r: ReporteResumen): string {
    const barras = (n: number, total: number): string => {
      const pct = total > 0 ? Math.round((n / total) * 20) : 0;
      return `[${"#".repeat(pct)}${".".repeat(20 - pct)}] ${n}`;
    };
    const secciones = [
      `\n${this.LINEA}`,
      `  ${r.periodo}`,
      `  Total: ${r.totalIncidentes}`,
      this.LINEA_DELGADA,
      `  Por prioridad:`,
      `    Alta   ${barras(r.porPrioridad.alta, r.totalIncidentes)}`,
      `    Media  ${barras(r.porPrioridad.media, r.totalIncidentes)}`,
      `    Baja   ${barras(r.porPrioridad.baja, r.totalIncidentes)}`,
      this.LINEA_DELGADA,
      `  Por estado:`,
      `    Abiertos    : ${r.porEstado["abierto"]}`,
      `    En progreso : ${r.porEstado["en progreso"]}`,
      `    Resueltos   : ${r.porEstado["resuelto"]}`,
    ];
    if (r.incidentes.length > 0) {
      secciones.push(this.LINEA_DELGADA, "  Detalle:");
      r.incidentes.forEach((inc) => {
        secciones.push(`    - [#${inc.id}] ${inc.titulo} (${inc.estado.toUpperCase()})`);
      });
    }
    secciones.push(this.LINEA);
    return secciones.join("\n");
  }

  static estadisticas(e: EstadisticasGenerales): string {
    return [
      `\n${this.LINEA}`,
      `  ESTADISTICAS GENERALES - LABORATORIO C-27`,
      this.LINEA_DELGADA,
      `  Total registrado   : ${e.totalRegistrados}`,
      `  Abiertos           : ${e.abiertos}`,
      `  En progreso        : ${e.enProgreso}`,
      `  Resueltos          : ${e.resueltos}`,
      `  Tasa de resolucion : ${e.tasaResolucion}`,
      this.LINEA_DELGADA,
      `  Distribucion por prioridad:`,
      `    Alta   : ${e.porPrioridad.alta}`,
      `    Media  : ${e.porPrioridad.media}`,
      `    Baja   : ${e.porPrioridad.baja}`,
      this.LINEA,
    ].join("\n");
  }
}
