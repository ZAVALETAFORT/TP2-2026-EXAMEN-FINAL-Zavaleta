import MemoryDao from "../dao/MemoryDao.js";
import SecurityMailService from "../services/SecurityMailService.js";
import create from "../useCases/create.js";
import transferir from "../useCases/transferir.js";
import getById from "../useCases/getById.js";
import getAll from "../useCases/getAll.js";
// Ensambla instancias independientes e inyecta las dependencias.
// Serializa escrituras para evitar carreras entre validación y persistencia.
export default function buildUseCases() {
  const cuentas = new MemoryDao("alias");
  const auditoria = new MemoryDao();
  const mail = new SecurityMailService();
  let pending = Promise.resolve();
  const write = action => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };
  return {
    create: data => write(() => create(data, cuentas)),
    transferir: data => write(() => transferir(data, cuentas, auditoria, mail)),
    get: alias => getById(alias, cuentas),
    auditoria: () => getAll(auditoria)
  };
}
