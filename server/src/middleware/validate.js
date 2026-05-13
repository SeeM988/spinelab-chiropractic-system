import { validationResult } from "express-validator";

export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  return res.status(422).json({
    message: "Please check the submitted fields.",
    errors: result.array().map((error) => ({
      field: error.path,
      message: error.msg
    }))
  });
}
