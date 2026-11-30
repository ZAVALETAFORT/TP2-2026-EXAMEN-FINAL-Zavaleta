import AppError from "../errors/AppError.js";
import Puja from "../models/Puja.js";

export default async function pujar(data, lotesDao, pujasDao, notifier) {
  const lote = await lotesDao.getById(data.codigoLote);
  if (!lote) throw new AppError("Lote no encontrado", 404);
  const ahora = new Date();
  const restante = Date.parse(lote.fechaCierre) - ahora.getTime();
  if (restante <= 0 || lote.estado === "FINALIZADA") {
    if (lote.estado !== "FINALIZADA") await lotesDao.update(lote.codigoLote, { estado: "FINALIZADA" });
    throw new AppError("La subasta ya ha finalizado", 400);
  }

  // Comparar el cociente evita redondear el monto mínimo a un entero.
  if (data.montoOfertado / lote.ofertaActual < 1.05) {
    throw new AppError("La oferta debe superar al menos en un 5% el valor actual", 400);
  }
  if (data.postorEmail === lote.mejorPostorEmail) throw new AppError("Ya posees la oferta más alta actual", 400);

  const extensionTiempo = restante < 2 * 60 * 1000;
  const fechaCierre = extensionTiempo
    ? new Date(Date.parse(lote.fechaCierre) + 2 * 60 * 1000).toISOString()
    : lote.fechaCierre;
  const actualizado = await lotesDao.update(lote.codigoLote, {
    ofertaActual: data.montoOfertado, mejorPostorEmail: data.postorEmail, fechaCierre,
  });
  const puja = await pujasDao.save(new Puja(data, ahora.toISOString()));
  if (lote.mejorPostorEmail) {
    await notifier.notify({ subject: "Oferta superada", body: lote.mejorPostorEmail + " - " + lote.codigoLote });
  }
  return { ...puja, extensionTiempo, fechaCierre: actualizado.fechaCierre };
}
