// El controlador traduce HTTP; no conoce DAOs ni reglas de negocio.
export default class Controller {
  #useCases;
  constructor(useCases) {
    this.#useCases = useCases;
  }
  create = async (req, res) => res.status(201).json(await this.#useCases.create(req.body));
  transferir = async (req, res) => res.status(201).json(await this.#useCases.transferir(req.body));
  get = async (req, res) => res.json(await this.#useCases.get(req.params.alias));
  auditoria = async (req, res) => res.json(await this.#useCases.auditoria());
}
