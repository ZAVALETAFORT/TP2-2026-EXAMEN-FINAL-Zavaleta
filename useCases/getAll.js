// La consulta se reutiliza con el DAO de vehículos.
export default async function getAll(dao) {
  return dao.getAll();
}
