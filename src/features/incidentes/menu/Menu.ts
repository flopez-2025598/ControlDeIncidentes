import * as readline from "readline";
import { GestorIncidentes } from "../services/GestorIncidentes";
import { ReporteFormateador } from "../utils/ReporteFormateador";
import { CrearIncidenteDTO } from "../dto/CrearIncidenteDTO";

const gestor = new GestorIncidentes();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function preguntar(texto: string): Promise<string> {
  return new Promise((resolve) => rl.question(texto, (r: string) => resolve(r.trim())));
}

async function pedirPrioridad(): Promise<"baja" | "media" | "alta"> {
  while (true) {
    const valor = await preguntar("  Prioridad (1=baja, 2=media, 3=alta): ");
    if (valor === "1") return "baja";
    if (valor === "2") return "media";
    if (valor === "3") return "alta";
    console.log("  Opcion invalida. Ingresa 1, 2 o 3.");
  }
}

async function pedirEstado(): Promise<any> {
  while (true) {
    const valor = await preguntar("  Nuevo estado (1=abierto, 2=en progreso, 3=resuelto): ");
    if (valor === "1") return "abierto";
    if (valor === "2") return "en progreso";
    if (valor === "3") return "resuelto";
    console.log("  Opcion invalida. Ingresa 1, 2 o 3.");
  }
}

async function menuCrearIncidente(): Promise<void> {
  console.log("\n--- Nuevo Incidente ---");
  const titulo = await preguntar("  Titulo del problema: ");
  const descripcion = await preguntar("  Descripcion: ");
  const reportadoPor = await preguntar("  Reportado por: ");
  const prioridad = await pedirPrioridad();

  const dto: CrearIncidenteDTO = { titulo, descripcion, reportadoPor, prioridad };
  const nuevo = gestor.registrarIncidente(dto);
  console.log(`\n  Incidente #${nuevo.id} registrado correctamente.`);
}

async function menuCambiarEstado(): Promise<void> {
  console.log("\n--- Cambiar Estado ---");
  const idStr = await preguntar("  ID del incidente: ");
  const id = parseInt(idStr);
  if (isNaN(id)) { console.log("  ID invalido."); return; }
  const incidente = gestor.buscarPorId(id);
  if (!incidente) { console.log(`  No existe el incidente #${id}.`); return; }

  console.log(`  Incidente: ${incidente.titulo}`);
  console.log(`  Estado actual: ${incidente.estado.toUpperCase()}`);
  if (incidente.estado === "resuelto") { console.log("  Este incidente ya esta resuelto y no puede cambiar de estado."); return; }

  const permitidos = (incidente.estado && (incidente.estado === "abierto" ? ["en progreso"] : incidente.estado === "en progreso" ? ["resuelto"] : []));
  console.log(`  Transicion permitida: ${incidente.estado.toUpperCase()} -> ${permitidos.join(", ").toUpperCase()}`);

  const nuevoEstado = await pedirEstado();
  const resultado = gestor.cambiarEstado(id, nuevoEstado);
  console.log(`  ${resultado.mensaje}`);
}

async function menuBuscarPorId(): Promise<void> {
  console.log("\n--- Buscar por ID ---");
  const idStr = await preguntar("  ID del incidente: ");
  const id = parseInt(idStr);
  if (isNaN(id)) { console.log("  ID invalido."); return; }
  const incidente = gestor.buscarPorId(id);
  if (!incidente) { console.log(`  No existe el incidente #${id}.`); return; }
  console.log("\n" + ReporteFormateador.incidente(incidente));
}

function mostrarMenu(): void {
  console.log(`
========================================================
  LABORATORIO C-27 - Control de Incidentes
========================================================
  1. Registrar incidente
  2. Listar todos los incidentes
  3. Buscar incidente por ID
  4. Cambiar estado de un incidente
  5. Ver incidentes abiertos
  6. Ver incidentes resueltos
  7. Reporte diario
  8. Reporte mensual
  9. Incidentes por prioridad
  10. Estadisticas generales
  0. Salir
--------------------------------------------------------`);
}

export async function main(): Promise<void> {
  console.log("\n  Sistema iniciado - Laboratorio C-27");
  while (true) {
    mostrarMenu();
    const opcion = await preguntar("  Selecciona una opcion: ");
    switch (opcion) {
      case "1": await menuCrearIncidente(); break;
      case "2": console.log(ReporteFormateador.lista("TODOS LOS INCIDENTES", gestor.listarIncidentes())); break;
      case "3": await menuBuscarPorId(); break;
      case "4": await menuCambiarEstado(); break;
      case "5": console.log(ReporteFormateador.lista("INCIDENTES ABIERTOS", gestor.obtenerAbiertos())); break;
      case "6": console.log(ReporteFormateador.lista("INCIDENTES RESUELTOS", gestor.obtenerResueltos())); break;
      case "7": { const reporte = gestor.generarReporteDiario(); console.log(ReporteFormateador.reporte(reporte)); break; }
      case "8": { const ahora = new Date(); const reporte = gestor.generarReporteMensual(ahora.getMonth(), ahora.getFullYear()); console.log(ReporteFormateador.reporte(reporte)); break; }
      case "9": { const conteo = gestor.contarPorPrioridad(); console.log("\n  Incidentes por prioridad:"); console.log(`    Alta   : ${conteo.alta}`); console.log(`    Media  : ${conteo.media}`); console.log(`    Baja   : ${conteo.baja}`); break; }
      case "10": console.log(ReporteFormateador.estadisticas(gestor.obtenerEstadisticas())); break;
      case "0": console.log("\n  Sistema cerrado.\n"); rl.close(); return;
      default: console.log("  Opcion invalida. Intenta de nuevo.");
    }
  }
}
