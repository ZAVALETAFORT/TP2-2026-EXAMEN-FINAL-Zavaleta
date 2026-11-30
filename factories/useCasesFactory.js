import MemoryDao from "../dao/MemoryDao.js";
import MailService from "../services/MailService.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import remove from "../useCases/remove.js";
// Ensambla instancias independientes e inyecta las dependencias.
// Serializa escrituras para evitar carreras entre validación y persistencia.
export default function buildUseCases() {
  const dao = new MemoryDao();
  const mail = new MailService();
  let pending = Promise.resolve();
  const write = action => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };
  return {
    create: data => write(() => create(data, dao, mail)),
    getAll: filters => getAll(dao, filters),
    remove: id => write(() => remove(id, dao))
  };
}
