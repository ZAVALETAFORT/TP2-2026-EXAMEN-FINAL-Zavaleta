import AppError from "../errors/AppError.js";
import Producto from "../models/Producto.js";
import Alerta from "../models/Alerta.js";

const CRITICO = "STOCK CRITICO: Menos de 5 unidades";

// El alta y el egreso comparten el mismo flujo; se comprueban antes de guardar.
export default async function registrarMovimiento(data, productos, alertas, mail) {
  const { sku, nombre, tipo, cantidad } = data;
  const anterior = await productos.getById(sku);
  if (!anterior && tipo === "EGRESO") throw new AppError("Producto inexistente", 404);
  if (!anterior && !nombre) throw new AppError("Nombre requerido para un producto nuevo");
  const stockActual = (anterior?.stockActual ?? 0) + (tipo === "INGRESO" ? cantidad : -cantidad);
  if (stockActual < 0) throw new AppError("Stock insuficiente para realizar el egreso");
  if (!Number.isSafeInteger(stockActual)) throw new AppError("Stock fuera del rango permitido");
  const producto = await productos.save(new Producto({ sku, nombre: anterior?.nombre ?? nombre, stockActual }));
  const alertaReposicion = tipo === "EGRESO" && stockActual < 5 ? CRITICO : null;
  if (alertaReposicion) {
    await alertas.save(new Alerta(producto, alertaReposicion));
    await mail.notify({ subject: alertaReposicion, body: sku + " - stock " + stockActual });
  }
  return { created: !anterior, producto: { ...producto, alertaReposicion } };
}
