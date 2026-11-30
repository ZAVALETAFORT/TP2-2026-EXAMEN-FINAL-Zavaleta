import { COTIZACION_DOLAR, COTIZACION_ERROR } from "../config/config.js";

// Simula una consulta externa asíncrona sin depender de Internet.
export default async function fakeCotizacion() {
  await new Promise((resolve) => setTimeout(resolve, 30));
  if (COTIZACION_ERROR || !Number.isFinite(COTIZACION_DOLAR) || COTIZACION_DOLAR <= 0) {
    throw new Error("Cotización no disponible");
  }
  return COTIZACION_DOLAR;
}
