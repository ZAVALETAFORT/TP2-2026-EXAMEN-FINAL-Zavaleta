import MemoryDao from "../dao/MemoryDao.js";
import AlertMailService from "../services/AlertMailService.js";
import registrarMovimiento from "../useCases/registrarMovimiento.js";
import getAll from "../useCases/getAll.js";
// Ensambla instancias independientes e inyecta las dependencias.
// Serializa escrituras para evitar carreras entre validación y persistencia.
export default function buildUseCases() {
  const productos = new MemoryDao("sku");
  const alertas = new MemoryDao();
  const mail = new AlertMailService();
  let pending = Promise.resolve();
  const write = action => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };
  return {
    registrar: data => write(() => registrarMovimiento(data, productos, alertas, mail)),
    productos: () => getAll(productos),
    alertas: () => getAll(alertas)
  };
}
