// Combina filtros opcionales sin modificar la colección guardada.
export default async function getAll(dao, { prioridad, estado } = {}) {
  return (await dao.getAll()).filter(t =>
    (!prioridad || t.prioridad === prioridad) && (!estado || t.estado === estado));
}
