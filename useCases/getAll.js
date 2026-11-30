// La consulta se reutiliza con el DAO de auditoría.
export default async function getAll(dao) {
  return dao.getAll();
}
