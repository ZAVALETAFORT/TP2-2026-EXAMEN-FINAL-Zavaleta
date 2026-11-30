// Configuración del servidor y del gateway simulado.
export const PORT = Number(process.env.PORT ?? 8080);
export const COTIZACION_DOLAR = Number(process.env.COTIZACION_DOLAR ?? 1000);
export const COTIZACION_ERROR = process.env.COTIZACION_ERROR === "true";
