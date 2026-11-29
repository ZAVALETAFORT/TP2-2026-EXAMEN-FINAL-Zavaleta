// Consulta en memoria: ejemplo de filtro por texto y ordenamiento.
export default async function getAll(dao, { name, sort } = {}) {
  let items = await dao.getAll();
  if (name) items = items.filter(item => item.name.toLowerCase().includes(name.toLowerCase()));
  if (sort) items.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
  return items;
}
