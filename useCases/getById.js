// Busca el recurso; el controlador decide el HTTP 404 si no existe.
export default async function getById(id, dao) {
  return dao.getById(id);
}
