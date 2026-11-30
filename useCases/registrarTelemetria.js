import Vehiculo from "../models/Vehiculo.js";
import Incidente from "../models/Incidente.js";

// Actualiza la última lectura sin eliminar el historial de incidentes.
export default async function registrarTelemetria(data, vehiculos, incidentes, notifier) {
  const vehiculo = await vehiculos.save(new Vehiculo(data));
  for (const tipo of vehiculo.incidentes) {
    await incidentes.save(new Incidente(vehiculo, tipo));
  }
  if (vehiculo.incidentes.includes("EXCESO DE VELOCIDAD")) {
    await notifier.notify({ subject: "EXCESO DE VELOCIDAD", body: vehiculo.patente + " - " + vehiculo.velocidad + " km/h" });
  }
  return vehiculo;
}
