export default async function getAll(dao, { zona, disponible } = {}) {
  return (await dao.getAll()).filter((r) =>
    (!zona || r.zona === zona) && (disponible === undefined || r.disponible === disponible));
}
