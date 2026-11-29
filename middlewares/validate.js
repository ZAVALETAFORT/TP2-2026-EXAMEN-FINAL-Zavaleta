import AppError from "../errors/AppError.js";

// Valida y conserva los datos procesados por el schema.
export default function validate(schema, target = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      return next(new AppError(result.error.issues[0].message));
    }
    // Express 5 expone query como getter.
    if (target === "query") {
      Object.defineProperty(req, "query", { value: result.data, writable: true, configurable: true });
    } else if (target === "params") {
      Object.assign(req.params, result.data);
    } else {
      req.body = result.data;
    }
    next();
  };
}

export const validateParams = schema => validate(schema, "params");
export const validateQuery = schema => validate(schema, "query");
