// El controlador recibe casos de uso y traduce sus resultados a HTTP.
export default class Controller {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  create = async (req, res) => res.status(201).json(await this.#useCases.create(req.body));
  inscribir = async (req, res) => res.status(201).json(await this.#useCases.inscribir(req.body));
  getInscriptos = async (req, res) => res.json(await this.#useCases.getInscriptos(req.params.codigo));
}
