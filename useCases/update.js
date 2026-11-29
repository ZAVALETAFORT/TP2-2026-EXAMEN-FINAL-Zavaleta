// Recibe cambios ya validados; aquí van las reglas de actualización.
export default async function update(id, changes, dao) {
  return dao.update(id, changes);
}
