import AppError from "../errors/AppError.js";

// Traduce HTTP a casos de uso. Express 5 envía sus errores async al errorHandler.
export default class Controller {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  // POST: crea y devuelve el recurso guardado.
  create = async (req, res) => {
    res.status(201).json(await this.#useCases.create(req.body));
  };

  // GET: lista y aplica filtros ya validados.
  list = async (req, res) => {
    res.json(await this.#useCases.getAll(req.query));
  };

  // GET por ID: devuelve 404 si el recurso no existe.
  get = async (req, res) => {
    const item = await this.#useCases.getById(req.params.id);
    if (!item) throw new AppError("Recurso inexistente", 404);
    res.json(item);
  };

  // PUT: actualiza y devuelve el recurso.
  update = async (req, res) => {
    const item = await this.#useCases.update(req.params.id, req.body);
    if (!item) throw new AppError("Recurso inexistente", 404);
    res.json(item);
  };

  // DELETE: confirma la eliminación sin body.
  remove = async (req, res) => {
    const deleted = await this.#useCases.remove(req.params.id);
    if (!deleted) throw new AppError("Recurso inexistente", 404);
    res.status(204).end();
  };
}
