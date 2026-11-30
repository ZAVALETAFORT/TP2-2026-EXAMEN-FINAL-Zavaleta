// El controlador traduce HTTP; no conoce DAOs ni reglas de negocio.
export default class Controller {
  #useCases;
  constructor(useCases) {
    this.#useCases = useCases;
  }
  create = async (req, res) => res.status(201).json(await this.#useCases.create(req.body));
  list = async (req, res) => res.json(await this.#useCases.getAll(req.query));
  update = async (req, res) => res.json(await this.#useCases.update(req.params.id, req.body));
}
