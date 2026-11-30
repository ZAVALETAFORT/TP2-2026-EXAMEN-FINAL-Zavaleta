// El controlador recibe casos de uso y traduce sus resultados a HTTP.
export default class Controller {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  create = async (req, res) => res.status(201).json(await this.#useCases.create(req.body));
  validar = async (req, res) => res.json(await this.#useCases.validar(req.body));
  historial = async (req, res) => res.json(await this.#useCases.getHistorial(req.params.numeroTarjeta));
}
