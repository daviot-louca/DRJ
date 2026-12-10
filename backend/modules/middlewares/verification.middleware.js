/**
 * Valide req.body / req.params / req.query avec des schémas zod.
 * Les données nettoyées sont placées dans req.validated (req.query est en lecture seule dans Express 5).
 * Usage : validate({ body: monSchema, params: idParamSchema })
 */
export const validate = (schemas) => (req, res, next) => {
  req.validated = {};
  for (const key of ['body', 'params', 'query']) {
    if (schemas[key]) {
      // Lève une ZodError gérée par error.middleware
      req.validated[key] = schemas[key].parse(req[key] ?? {});
    }
  }
  next();
};
