export default async function getAll(dao, { page = 1, limit = 5, sort } = {}) {
  const polizas = await dao.getAll();
  if (sort) polizas.sort((a, b) => (a.primaMensualArs - b.primaMensualArs) * (sort.startsWith("-") ? -1 : 1));
  const inicio = (page - 1) * limit;
  return { page, limit, total: polizas.length, polizas: polizas.slice(inicio, inicio + limit) };
}
