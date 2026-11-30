// El controlador recibe casos de uso y traduce sus resultados a HTTP.
export default class Controller {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  create = async (req, res) => res.status(201).json(await this.#useCases.create(req.body));
  pujar = async (req, res) => res.status(201).json(await this.#useCases.pujar(req.body));
  list = async (req, res) => res.json(await this.#useCases.getAll(req.query));
  getPujas = async (req, res) => res.json(await this.#useCases.getPujas(req.params.codigoLote));
}
