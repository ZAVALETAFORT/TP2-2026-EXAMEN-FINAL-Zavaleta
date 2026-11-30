// El controlador recibe casos de uso y traduce sus resultados a HTTP.
export default class Controller {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  create = async (req, res) => res.status(201).json(await this.#useCases.despachar(req.body));
  entregar = async (req, res) => res.json(await this.#useCases.entregar(req.params.trackingCode));
  list = async (req, res) => res.json(await this.#useCases.getAll(req.query));
}
