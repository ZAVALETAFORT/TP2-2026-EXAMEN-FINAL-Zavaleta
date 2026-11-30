import AppError from "../errors/AppError.js";
import Pedido from "../models/Pedido.js";

export default async function despachar(data, pedidosDao, repartidoresDao, notifier) {
  if (await pedidosDao.getById(data.trackingCode)) throw new AppError("Código de seguimiento duplicado", 409);
  const candidatos = (await repartidoresDao.getAll()).filter((r) =>
    r.disponible && r.zona === data.zonaDestino && r.capacidadMaxKg >= data.pesoKg);
  candidatos.sort((a, b) => a.pedidosActivos - b.pedidosActivos);
  const repartidor = candidatos[0];
  if (!repartidor) throw new AppError("No hay repartidores disponibles en la zona para ese peso", 409);

  const pedido = await pedidosDao.save(new Pedido(data, repartidor.dni));
  const pedidosActivos = repartidor.pedidosActivos + 1;
  await repartidoresDao.update(repartidor.dni, { pedidosActivos, disponible: pedidosActivos < 3 });
  await notifier.notify({ subject: "Pedido asignado", body: data.clienteEmail + " - " + pedido.trackingCode + " - " + repartidor.nombre });
  return pedido;
}
