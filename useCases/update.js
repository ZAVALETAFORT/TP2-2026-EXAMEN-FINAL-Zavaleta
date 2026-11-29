// Actualiza el recurso y ejecuta la acción adicional si existe.
export default async function update(id, changes, dao, onChange) {
  const item = await dao.update(id, changes);
  if (item) await onChange?.(id);
  return item;
}
