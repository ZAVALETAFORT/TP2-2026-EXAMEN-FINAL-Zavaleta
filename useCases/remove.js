// Elimina el recurso y su alerta, si existe.
export default async function remove(id, dao, alertsDao) {
  const deleted = await dao.delete(id);
  if (deleted) await alertsDao.delete(id);
  return deleted;
}
