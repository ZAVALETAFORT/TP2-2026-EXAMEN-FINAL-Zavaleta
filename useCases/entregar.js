import AppError from "../errors/AppError.js";

export default async function entregar(trackingCode, pedidosDao, repartidoresDao) {
  const pedido = await pedidosDao.getById(trackingCode);
  if (!pedido) throw new AppError("Pedido no encontrado", 404);
  if (pedido.estado === "ENTREGADO") throw new AppError("El pedido ya fue entregado", 400);
  const repartidor = await repartidoresDao.getById(pedido.repartidorAsignadoDni);
  const entregado = await pedidosDao.update(trackingCode, { estado: "ENTREGADO" });
  await repartidoresDao.update(repartidor.dni, {
    pedidosActivos: repartidor.pedidosActivos - 1,
    disponible: true,
  });
  return entregado;
}
