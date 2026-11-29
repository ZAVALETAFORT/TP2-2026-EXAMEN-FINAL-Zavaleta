// Elimina el recurso y permite limpiar los datos relacionados por inyección.
export default async function remove(id, dao, onChange) {
  const deleted = await dao.delete(id);
  if (deleted) await onChange?.(id);
  return deleted;
}
