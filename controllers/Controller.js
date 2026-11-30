// El controlador traduce HTTP; no conoce DAOs ni reglas de negocio.
export default class Controller {
  #useCases;
  constructor(useCases) {
    this.#useCases = useCases;
  }
  create = async (req, res) => res.status(200).json(await this.#useCases.registrar(req.body));
  list = async (req, res) => res.json(await this.#useCases.vehiculos());
  incidentes = async (req, res) => res.json(await this.#useCases.incidentes(req.params.patente));
}
