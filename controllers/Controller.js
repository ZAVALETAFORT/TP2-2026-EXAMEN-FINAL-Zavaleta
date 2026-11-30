// El controlador traduce HTTP; no conoce DAOs ni reglas de negocio.
export default class Controller {
  #useCases;
  constructor(useCases) {
    this.#useCases = useCases;
  }
  create = async (req, res) => res.status(201).json(await this.#useCases.create(req.body));
  list = async (req, res) => res.json(await this.#useCases.getAll(req.query));
  remove = async (req, res) => {
    await this.#useCases.remove(req.params.id);
    res.status(204).end();
  };
}
