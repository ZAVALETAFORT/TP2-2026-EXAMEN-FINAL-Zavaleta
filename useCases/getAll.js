// Ambos filtros son independientes y se pueden combinar.
export default async function getAll(dao, { especialidad, fecha } = {}) {
  return (await dao.getAll()).filter(t =>
    (!especialidad || t.especialidad === especialidad) && (!fecha || t.fecha === fecha));
}
