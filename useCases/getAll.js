export default async function getAll(dao, { estado, sort } = {}) {
  const lotes = (await dao.getAll()).filter((lote) => !estado || lote.estado === estado);
  if (sort) lotes.sort((a, b) => (a.ofertaActual - b.ofertaActual) * (sort.startsWith("-") ? -1 : 1));
  return lotes;
}
